import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Environment Variables (Server-Side Only)
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const SPREADSHEET_ID = process.env.SPREADSHEET_ID;
const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL;
const N8N_REGENERATE_WEBHOOK_URL = process.env.N8N_REGENERATE_WEBHOOK_URL;
const N8N_VIDEO_WEBHOOK_URL = process.env.N8N_VIDEO_WEBHOOK_URL;
const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL;
const SHEET_NAME = 'Sheet1';

// --- API Routes ---

// 1. Trigger Workflow (N8N)
app.post('/api/trigger-workflow', async (req, res) => {
    try {
        const { job_id, chatInput } = req.body;

        if (!N8N_WEBHOOK_URL) throw new Error("N8N Webhook URL not configured");

        await axios.post(N8N_WEBHOOK_URL, {
            job_id,
            chatInput
        });

        res.json({ success: true, message: "Workflow triggered" });
    } catch (error) {
        console.error("Error triggering workflow:", error.message);
        res.status(500).json({ error: "Failed to trigger workflow" });
    }
});

// 2. Fetch Job Status (Google Sheets API)
app.get('/api/job-status/:jobId', async (req, res) => {
    try {
        const { jobId } = req.params;

        if (!GOOGLE_API_KEY || !SPREADSHEET_ID) {
            throw new Error("Google API credentials not configured");
        }

        const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${SHEET_NAME}?key=${GOOGLE_API_KEY}`;
        const response = await axios.get(url);

        const rows = response.data.values;
        if (!rows || rows.length < 2) {
            return res.status(404).json({ error: "No data found" });
        }

        const headers = rows[0];
        const jobIndex = headers.indexOf('job_id');

        if (jobIndex === -1) {
            return res.status(500).json({ error: "Column job_id not found in Sheet" });
        }

        const jobRow = rows.find(row => row[jobIndex] === jobId);

        if (!jobRow) {
            return res.status(404).json({ error: "Job ID not found" });
        }

        // Map row to object
        const jobData = {};
        headers.forEach((header, index) => {
            jobData[header] = jobRow[index] || '';
        });

        res.json(jobData);

    } catch (error) {
        console.error("Error fetching job status:", error.message);
        res.status(500).json({ error: "Failed to fetch job status" });
    }
});

// 3. Update Narration (Google Apps Script)
app.post('/api/update-narration', async (req, res) => {
    try {
        const { job_id, narration } = req.body;

        if (!GOOGLE_SCRIPT_URL) throw new Error("Google Script URL not configured");

        // Google Apps Script requires stringified body for this specific setup
        // and often follows redirects which Axios handles by default
        await axios.post(GOOGLE_SCRIPT_URL, JSON.stringify({
            job_id,
            narration
        }), {
            headers: { 'Content-Type': 'text/plain' },
            maxRedirects: 5
        });

        res.json({ success: true, message: "Narration updated" });

    } catch (error) {
        console.error("Error updating narration:", error.message);
        // Apps Script often returns 302/html which might throw in axios if not handled
        // For now, if it fails, we assume generic error
        res.status(500).json({ error: "Failed to update narration" });
    }
});

// 4. Update Image URLs (Google Apps Script)
app.post('/api/update-images', async (req, res) => {
    try {
        const { job_id, image_urls } = req.body;

        if (!GOOGLE_SCRIPT_URL) throw new Error("Google Script URL not configured");

        await axios.post(GOOGLE_SCRIPT_URL, JSON.stringify({
            job_id,
            image_urls
        }), {
            headers: { 'Content-Type': 'text/plain' },
            maxRedirects: 5
        });

        res.json({ success: true, message: "Images updated" });

    } catch (error) {
        console.error("Error updating images:", error.message);
        res.status(500).json({ error: "Failed to update images" });
    }
});

// 5. Regenerate Image (N8N)
app.post('/api/regenerate-image', async (req, res) => {
    try {
        const { job_id, scene_index } = req.body;

        if (!N8N_REGENERATE_WEBHOOK_URL) throw new Error("Regenerate Webhook URL not configured");

        const response = await axios.post(N8N_REGENERATE_WEBHOOK_URL, {
            job_id,
            scene_index
        });

        if (response.data && response.data.new_image_url) {
            res.json(response.data);
        } else {
            throw new Error("No image URL returned");
        }

    } catch (error) {
        console.error("Error regenerating image:", error.message);
        res.status(500).json({ error: "Failed to regenerate image" });
    }
});

// 6. Generate Video (N8N)
app.post('/api/generate-video', async (req, res) => {
    try {
        const { job_id } = req.body;

        if (!N8N_VIDEO_WEBHOOK_URL) throw new Error("Video Webhook URL not configured");

        // Fire and forget (or wait depending on n8n responsiveness)
        // Similar to client-side, we might get a timeout if n8n takes too long
        // But for triggering, it should be fast.

        // We'll catch timeout specifically
        try {
            await axios.post(N8N_VIDEO_WEBHOOK_URL, { job_id }, { timeout: 5000 }); // Short timeout for trigger
        } catch (e) {
            // Ignore timeout, assume triggered
            if (e.code === 'ECONNABORTED') {
                console.log("Trigger time out, but likely successful");
            } else {
                throw e;
            }
        }

        res.json({ success: true, message: "Video generation triggered" });

    } catch (error) {
        console.error("Error generating video:", error.message);
        res.status(500).json({ error: "Failed to generate video" });
    }
});

// Start Server (Local Only)
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

// Export for Vercel
export default app;
