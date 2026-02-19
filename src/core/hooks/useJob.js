import { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { api } from '../services/api';

/**
 * Custom hook to manage N8N job lifecycle
 */
export const useJob = () => {
    const [jobId, setJobId] = useState('');
    const [status, setStatus] = useState('IDLE'); // IDLE, POLLING, COMPLETED, ERROR
    const [progress, setProgress] = useState(0);
    const [progressText, setProgressText] = useState('Ready to generate');
    const [data, setData] = useState(null); // Stores the full row data from Google Sheets
    const [error, setError] = useState(null);
    const [videoStatus, setVideoStatus] = useState('IDLE'); // IDLE, GENERATING, READY
    const [videoUrl, setVideoUrl] = useState(null);
    const pollingRef = useRef(null);
    const videoPollingRef = useRef(null); // Separate ref for video polling
    const dataRef = useRef(null); // Ref to hold latest data for immediate access

    const searchJob = async (idToSearch) => {
        if (!idToSearch) return;

        // Stop any existing polling
        stopPolling();

        setStatus('POLLING');
        setProgress(50);
        setProgressText('Searching for Job ID...');
        setError(null);
        setJobId(idToSearch);

        try {
            const jobData = await api.fetchJobStatus(idToSearch);

            if (jobData) {
                // Check if it has essential data (Image URLs and Narasi)
                // Note: Google Sheets API returns empty string for empty cells, so just check existence
                if (jobData['image_urls'] && jobData['narasi']) {
                    setData(jobData);
                    dataRef.current = jobData; // Update Ref
                    setStatus('COMPLETED');
                    setProgress(100);
                    setProgressText('Job loaded successfully!');
                } else {
                    // Check if video is already available on load
                    if (jobData['fullvideo_url']) {
                        setVideoStatus('READY');
                        setVideoUrl(jobData['fullvideo_url']);
                    }

                    setStatus('POLLING');
                    setProgressText('Job found! Syncing status...');
                    startPolling(idToSearch);
                }
            } else {
                setError('Job ID not found in the database.');
                setStatus('IDLE');
                setData(null);
            }
        } catch (err) {
            console.error(err);
            setError('Error searching for job.');
            setStatus('ERROR');
        }
    };

    /**
     * Saves updated narration to Google Sheets
     * @param {Array<string>} newNarrationsArray 
     */
    const saveNarration = async (newNarrationsArray) => {
        // We use jobId now because the Google Script handles the lookup
        if (!jobId) {
            console.error("Cannot save: No Job ID available.");
            throw new Error("Missing Job ID for save.");
        }

        try {
            // Reassemble array into newline-separated string
            const newNarrationString = newNarrationsArray.join('\n');

            // Call API to update using Job ID
            await api.updateNarration(jobId, newNarrationString);

            // Update local state to reflect saved data
            const updatedData = {
                ...dataRef.current, // Use Ref
                narasi: newNarrationString
            };

            setData(prev => updatedData);
            dataRef.current = updatedData; // Update Ref

            return true;
        } catch (err) {
            console.error("Failed to save narration:", err);
            throw err;
        }
    };

    /**
     * Regenerates an image for a specific scene
     * @param {number} sceneIndex - 1-based scene index (1, 2, 3...)
     */
    const regenerateScene = async (sceneIndex) => {
        if (!jobId) {
            console.error("Cannot regenerate: No Job ID available.");
            throw new Error("Missing Job ID.");
        }

        try {
            console.log(`Starting regeneration for Scene ${sceneIndex}...`);
            const newImageUrl = await api.regenerateImage(jobId, sceneIndex);

            if (newImageUrl) {
                console.log(`Regeneration successful. New URL: ${newImageUrl}`);

                // 1. Construct new array based on CURRENT data (from Ref)
                const currentData = dataRef.current || {};
                let updatedImageUrls = [];

                if (currentData.image_urls) {
                    if (Array.isArray(currentData.image_urls)) {
                        updatedImageUrls = [...currentData.image_urls];
                    } else if (typeof currentData.image_urls === 'string') {
                        try {
                            updatedImageUrls = JSON.parse(currentData.image_urls);
                        } catch (e) {
                            console.error("Error parsing image_urls for update:", e);
                            updatedImageUrls = [];
                        }
                    }
                }

                // Ensure it's an array and has enough slots
                if (!Array.isArray(updatedImageUrls)) updatedImageUrls = [];

                // Update the specific index
                if (sceneIndex < updatedImageUrls.length) {
                    updatedImageUrls[sceneIndex] = newImageUrl;
                } else {
                    // If array is shorter than index, fill with empty strings up to index
                    while (updatedImageUrls.length < sceneIndex) {
                        updatedImageUrls.push("");
                    }
                    updatedImageUrls.push(newImageUrl);
                }

                // 2. Update Local State & Ref immediately
                const updatedData = {
                    ...currentData,
                    image_urls: updatedImageUrls
                };

                setData(updatedData);
                dataRef.current = updatedData; // CRITICAL: Update ref so next regenerate sees this

                // 3. Persist to Google Sheet
                // We send the JSON string of the array
                await api.updateImageUrls(jobId, JSON.stringify(updatedImageUrls));

                return true;
            }
        } catch (err) {
            console.error("Failed to regenerate scene:", err);
            throw err;
        }
    };

    const generateFinalVideo = async () => {
        if (!jobId) {
            console.error("Cannot generate video: No Job ID.");
            return;
        }

        try {
            setVideoStatus('GENERATING');
            await api.generateVideo(jobId);
            startVideoPolling(jobId);
        } catch (err) {
            console.error("Failed to start video generation:", err);
            setVideoStatus('ERROR'); // Or handle error UI
        }
    };

    const startVideoPolling = (currentJobId) => {
        if (videoPollingRef.current) clearInterval(videoPollingRef.current);

        // Poll every 29 seconds as requested
        videoPollingRef.current = setInterval(async () => {
            const jobData = await api.fetchJobStatus(currentJobId);
            if (!jobData) return;

            // Sync data just in case
            setData(jobData);
            dataRef.current = jobData;

            // Check progress
            const audioStatus = jobData['Audio_checking'];
            const stitchingStatus = jobData['Video stiching status'];
            const finalVideoUrl = jobData['fullvideo_url'];

            if (finalVideoUrl) {
                setVideoStatus('READY');
                setVideoUrl(finalVideoUrl);
                stopVideoPolling();
            } else if (stitchingStatus === 'DONE') {
                // Audio done, stitching done, waiting for final upload
                // Maybe update some text state if we want to show detailed progress
            } else if (audioStatus === 'DONE') {
                // Audio done, stitching in progress
            }
        }, 29000);
    };

    const stopVideoPolling = () => {
        if (videoPollingRef.current) {
            clearInterval(videoPollingRef.current);
            videoPollingRef.current = null;
        }
    };

    const startJob = async (prompt) => {
        // Generate new Numeric ID (max 15 chars)
        // Date.now() is 13 digits + 2 random digits = 15 digits
        const timestamp = Date.now().toString();
        const random = Math.floor(10 + Math.random() * 90); // 2 digit random (10-99)
        const newJobId = `${timestamp}${random}`;
        setJobId(newJobId);

        // Reset state
        setStatus('POLLING');
        setProgress(10);
        setProgressText('Initializing Job...');
        setError(null);
        setData(null);

        try {
            // Trigger n8n webhook
            // Note: We ignore 500 errors here because n8n might timeout while processing
            // but the workflow actually started. We will verify via polling.
            try {
                await api.triggerWorkflow(newJobId, prompt);
            } catch (e) {
                console.warn("Trigger warning (likely n8n timeout):", e);
                // Proceed to polling anyway
            }

            // Start polling for updates
            startPolling(newJobId);
        } catch (err) {
            console.error(err);
            setError('Failed to start job. Please check your connection or try again.');
            setStatus('ERROR');
        }
    };

    const startPolling = (currentJobId) => {
        // Clear existing interval if any
        if (pollingRef.current) clearInterval(pollingRef.current);

        // Poll every 4 seconds
        pollingRef.current = setInterval(async () => {
            const jobData = await api.fetchJobStatus(currentJobId);

            if (!jobData) {
                // Job might not be in sheet yet (n8n processing initial delay)
                setProgress(20);
                setProgressText('Waiting for AI response...');
                return;
            }

            // Update local data state with latest from sheet
            setData(jobData);
            dataRef.current = jobData; // Sync Ref with Polling result

            // Calculate Progress based on populated fields
            let newProgress = 20;
            let text = 'Processing...';

            // Logic: Check which columns are filled to determine progress
            if (jobData['base image']) {
                newProgress = 40;
                text = 'Generating Base Character Image...';
            }
            if (jobData['narasi']) {
                newProgress = 60;
                text = 'Writing Story Script...';
            }
            if (jobData['prompt next scene']) {
                newProgress = 80;
                text = 'Designing Visual Prompts per Scene...';
            }
            if (jobData['image_urls']) {
                newProgress = 90;
                text = 'Finalizing 40 Scenes Rendering...';
            }

            // Allow for manual status update if n8n finishes
            if (jobData['status'] === 'DONE') {
                newProgress = 100;
                text = 'Completed!';
                setStatus('COMPLETED');
                stopPolling();
            }

            setProgress(newProgress);
            setProgressText(text);

        }, 4000);
    };

    const stopPolling = () => {
        if (pollingRef.current) {
            clearInterval(pollingRef.current);
            pollingRef.current = null;
        }
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopPolling();
            stopVideoPolling();
        };
    }, []);

    return {
        jobId,
        status,
        progress,
        progressText,
        data,
        error,
        startJob,
        searchJob,
        saveNarration,
        regenerateScene,
        generateFinalVideo,
        videoStatus,
        videoUrl
    };
};
