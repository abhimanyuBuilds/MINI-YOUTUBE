import Mailgen from "mailgen"
import nodemailer from "nodemailer"

export const sendMail = async (options) => {
    const mailGenerator = new Mailgen({
        theme: 'default',
        product: {
            // this will appear in header $ footer of e-mail

            name: 'SOCIAL_MEDIA_COMMUNITY',
            link: 'http://SOCIAL-COMMUNITY.com'
        }
    });
    const emailText = mailGenerator.generatePlaintext(options.mailgenContent);
    const emailHTML = mailGenerator.generate(options.mailgenContent);


    const transport = nodemailer.createTransport({
        host: process.env.MAILTRAP_SMTP_HOST,
        port: process.env.MAILTRAP_SMTP_PORT,
        secure: false,
        auth: {
            user: process.env.MAILTRAP_SMTP_USERNAME,
            pass: process.env.MAILTRAP_SMTP_PASSWORD
        },
    });

    const mail = {
        from: " ",
        to: options,
        subject: options.subject,
        text: emailText,
        html: emailHTML
    }

    try {
        await transport.sendMail(mail)
    } catch (error) {
        console.error("Email service failed. Make sure that you have provided your mailtrap credentials in the .env")
        console.error("Error", error)
    }
}



const emailVerificationMailgenContent = (username, verificationUrl) => {
    return {
        body: {
            name: username,
            intro: 'Welcome to our App We\'re very excited to have you on board.',
            action: {
                instructions: 'To verify your mail , please click here:',
                button: {
                    color: '#1e67b1', // Optional action button color
                    text: 'Confirm your account',
                    link: verificationUrl
                }

            },
            outro: 'Need help, or have questions? Just reply to this email, we\'d love to help.'
        }
    }
};



const forgotPasswordVerificationMailgenContent = (username , passwordRestUrl) => {
    return {
        body:{
            name: username,
            intro : 'We got a request to reset the password of your account:',
            action:{
                instruction: 'To reset the password click on the following button or link ',
                button:{
                    color: '#bc5022',
                    text: "Reset Password",
                    link: passwordRestUrl
                }
            },
            outro: 'Need help, or have questions? Just reply to this email, we\'d love to help.'
        }
    }
};


export { emailVerificationMailgenContent ,  forgotPasswordVerificationMailgenContent}