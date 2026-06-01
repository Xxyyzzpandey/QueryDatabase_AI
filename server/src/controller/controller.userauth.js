import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken';
import { User } from "../Database/userSchema.js";

const COOKIE_OPTIONS = {
  httpOnly: true, 
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict', 
  maxAge: 7 * 24 * 60 * 60 * 1000 
};

/**
 * @desc    Registers a new user, hashes password, assigns HttpOnly cookie
 * @route   POST /api/auth/signup
 */
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing mandatory fields: name, email, and password are required.' 
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format. Please provide a valid email address."
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: 'Password validation failure: Password must be at least 6 characters long.' 
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ 
        success: false, 
        message: 'Conflict error: An account with this email address already exists.' 
      });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    });

    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('token', token, COOKIE_OPTIONS);

    return res.status(201).json({
      success: true,
      status: 'SUCCESS',
      message: 'User account registered and logged in successfully.',
      user: {
        id: newUser._id.toString(), 
        name: newUser.name,
        email: newUser.email
      }
    });

  } catch (err) {
    console.error('Signup Controller Exception:', err);
    return res.status(500).json({ 
      success: false, 
      message: 'Internal processing exception occurred during signup pipeline execution.',
      error: err.message 
    });
  }
};

/**
 * @desc    Authenticates pre-existing users using email and password, assigns HttpOnly cookie
 * @route   POST /api/auth/signin
 */
export const signin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Authentication failure: Email and password fields must be filled out."
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials: The provided email or password does not match our records."
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials: The provided email or password does not match our records."
      });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('token', token, COOKIE_OPTIONS);

    return res.status(200).json({
      success: true,
      status: 'SUCCESS',
      message: 'User authentication process verified successfully.',
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email
      }
    });

  } catch (err) {
    console.error('Signin Controller Exception:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal processing exception occurred during signin pipeline execution.',
      error: err.message
    });
  }
};

/**
 * @desc    Clears session cookie token to break authentication persistence layer
 * @route   POST /api/auth/signout
 */
export const signout = async (req, res) => {
  try {
    res.cookie('token', '', { 
      ...COOKIE_OPTIONS, 
      expires: new Date(0), 
      maxAge: 0 
    });
    
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully. Cookie token dropped.'
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};