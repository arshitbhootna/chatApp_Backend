import amqp from 'amqplib';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();


export const startSendOtpConsumer = async () => {
    try {
        const connection = await amqp.connect({
            protocol: "amqp",
            hostname: process.env.Rabbitmq_Host,
            port: 5672,
            username: process.env.Rabbitmq_Username,
            password: process.env.Rabbitmq_Password,
        });
        console.log(`user: ${process.env.EMAIL_USER},
                pass: ${process.env.EMAIL_PASSWORD},`)
        const channel = await connection.createChannel();
        const queueName = "send-otp";
        await channel.assertQueue(queueName, { durable: true });

        // Improvement: Create transporter once outside the consumer callback
        const transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 465,
            secure: true, // Use secure connection on port 465
            auth: {
                user: process.env.EMAIL_USER || "arshitbhootna9414@gmail.com",
                pass: process.env.EMAIL_PASSWORD,
            },
        });

        console.log("✅ Mail service consumer started, listening for OTP emails");

        // Email validation function
        const isValidEmail = (email: string): boolean => {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(email);
        };

        channel.consume(queueName, async (msg) => {
            if (msg) {
                try {
                    const parsedMsg = JSON.parse(msg.content.toString());
                    console.log('📨 Received message:', parsedMsg);

                    const { to, subject, body } = parsedMsg;

                    // Validate required fields
                    if (!to || !subject || !body) {
                        console.error('❌ Missing required fields:', { to, subject, body });
                        channel.nack(msg, false, false); // Don't requeue invalid messages
                        return;
                    }

                    // Validate email format
                    if (!isValidEmail(to)) {
                        console.error('❌ Invalid email address:', to);
                        channel.nack(msg, false, false); // Don't requeue invalid emails
                        return;
                    }

                    console.log(`📧 Sending email to: ${to}`);

                    await transporter.sendMail({
                        from: `"My Awesome App" <${process.env.EMAIL_USER}>`,
                        to,
                        subject,
                        text: body,
                    });

                    console.log(`✅ OTP mail sent to ${to}`);
                    channel.ack(msg);
                } catch (error) {
                    const errMsg = error.message as string ;
                    console.error(`Failed to send OTP: ${errMsg}`);
                    channel.nack(msg, false, true);
                }
            }
        });
    } catch (error) {
        console.error("Failed to start RabbitMQ consumer:", error);
    }
};