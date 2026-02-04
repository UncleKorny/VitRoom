const express = require('express');
const fs = require('fs');
const app = express();
const cors = require('cors');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const userRouter = require('./routes/userRoute');
const courseRouter = require('./routes/courseRoute');
const socialsRouter = require('./routes/socialsRoute');
const feedbackRouter = require('./routes/feedbackRoute');
const assignmentRouter = require('./routes/assignmentRoute');
const submissionRouter = require('./routes/submissionRoute');
const testRouter = require('./routes/testRoute');
const path = require('path');
const session = require('express-session');
const passport = require('passport');
const { PrismaClient } = require('@prisma/client');

const GoogleStrategy = require('passport-google-oauth20').Strategy;

app.use(cors({
    origin: 'http://localhost:3000', 
    credentials: true,
}));
app.use((req, res, next) => {
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
    res.setHeader("Access-Control-Allow-Origin", "http://localhost:3000");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    next();
});
app.use(express.json());
app.use(cookieParser()); 
app.use(express.urlencoded({ extended: true }));
dotenv.config();
const prisma = new PrismaClient();
(async () => {
    try {
      await prisma.$connect();
      console.log('✅ Connected to SQLite via Prisma');
    } catch (err) {
      console.error('❌ Failed to connect to Prisma:', err);
    }
  })();


passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "http://localhost:5000/api/users/google/callback",
}, (accessToken, refreshToken, profile, done) => {
    const user = {
        googleId: profile.id,
        displayName: profile.displayName,
        email: profile.emails[0].value,
    };
    done(null, user);
}));

passport.serializeUser((user, done) => {
    done(null, user);
});

passport.deserializeUser((user, done) => {
    done(null, user);
});

app.use(session({
    secret: 'your-session-secret',
    resave: false,
    saveUninitialized: true,
}));
app.use(passport.initialize());
app.use(passport.session());

app.use('/uploads', express.static('uploads'));
app.use('/api/users', userRouter);
app.use('/api/courses', courseRouter);
app.use('/api/socials', socialsRouter);
app.use('/api/feedback', feedbackRouter);
app.use('/api/assignments', assignmentRouter);
app.use('/api/submissions', submissionRouter);
app.use('/api/tests', testRouter);
app.get('*', (req, res) => {
    if (req.originalUrl.startsWith('/api')) {
        res.status(404).send({ message: 'API route not found' });
    } else {
        res.redirect(`http://localhost:3000${req.originalUrl}`);
    }
});

const port = process.env.port || 5000;
app.listen(port, (err) => {
    if (err) {
        console.log(err);
    } else {
        console.log(`Listening at http://localhost:${port}`);
    }
});
