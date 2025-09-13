const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const nodemailer = require('nodemailer');

const DEFAULT_STANDARD_CATEGORIES = [
    'Food', 'Transport', 'Bills', 'Entertainment', 'Health'
];

const createCategoryObject = (name, isStandard = false) => ({
    name: name,
    isStandard: isStandard
});

exports.register = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ error: 'User already exists' });
        }

        const initialCategories = DEFAULT_STANDARD_CATEGORIES.map(cat =>
            createCategoryObject(cat, true)
        );

        user = new User({
            email,
            password,
            categories: initialCategories
        });

        await user.save();
        res.status(201).json({ message: 'User registered' });
    } catch (err) {
        console.error("Registration Error:", err);
        res.status(400).json({ error: 'Registration failed' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ error: 'User not found' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: '1d'
        });
        res.json({ token, categories: user.categories });
    } catch (err) {
        res.status(500).json({ error: 'Login failed' });
    }
};

exports.requestPasswordReset = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
        const expiry = Date.now() + 10 * 60 * 1000;

        user.resetCode = resetCode;
        user.resetCodeExpiry = expiry;
        await user.save();

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Password Reset Code',
            text: `Your password reset code is: ${resetCode}. It will expire in 10 minutes.`
        });

        res.json({ message: 'Reset code sent to email' });
    } catch (err) {
        console.error("Request Reset Error:", err);
        res.status(500).json({ error: 'Failed to send reset code' });
    }
};

exports.verifyResetCode = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ error: 'User not found' });

        if (user.resetCode.trim() !== otp.trim() || Date.now() > user.resetCodeExpiry) {
            return res.status(400).json({ error: 'Invalid or expired code' });
        }

        res.json({ message: 'Code verified successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Verification failed' });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { email, newPassword } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ error: 'User not found' });

        user.password = await bcrypt.hash(newPassword, 10);
        user.resetCode = null;
        user.resetCodeExpiry = null;
        await user.save();

        res.json({ message: 'Password reset successful' });
    } catch (err) {
        res.status(500).json({ error: 'Password reset failed' });
    }
};
