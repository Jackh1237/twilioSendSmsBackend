// index.js

// Import required libraries
const express = require('express');
const twilio = require('twilio');

// Initialize the Express app
const app = express();

// Use middleware to parse incoming JSON and URL-encoded data.
// This is necessary to read data sent in the body of a POST request.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Get Twilio credentials from Replit Secrets (environment variables)
// This is a secure way to handle sensitive information.
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

// Initialize the Twilio client with your credentials
const client = twilio(accountSid, authToken);

// Define a POST endpoint for sending an SMS
// Your other application will call this endpoint.
app.post('/send-sms', async (req, res) => {
    // Extract the 'to' number and 'body' of the message from the request body.
    // The request body should be a JSON object like: { "to": "+1234567890", "body": "Hello from my app!" }
    const { to, body } = req.body;

    // Basic validation
    if (!to || !body) {
        return res.status(400).json({ error: 'Missing `to` or `body` parameters in the request.' });
    }

    try {
        // Use the Twilio client to create and send a message.
        const message = await client.messages.create({
            body: body,
            from: twilioPhoneNumber,
            to: to
        });

        // If the message is sent successfully, return a success message with the message SID.
        console.log(`SMS sent successfully to ${to}. SID: ${message.sid}`);
        res.status(200).json({
            success: true,
            message: 'SMS sent successfully.',
            sid: message.sid
        });
    } catch (error) {
        // If there's an error, log it and return an error response.
        console.error('Error sending SMS:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send SMS.',
            error: error.message
        });
    }
});

// A simple GET endpoint to confirm the server is running.
app.get('/', (req, res) => {
    res.status(200).send('Twilio SMS Server is running!');
});

// The port Replit uses is 3000. It is automatically available as an environment variable.
const PORT = process.env.PORT || 3000;

// Start the server and listen for incoming requests
app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
    console.log('You can now make a POST request to /send-sms to send a message.');
});
