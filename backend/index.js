const express = require("express");
const createApp = require("./app");

// Vercel detects this Express entry point and serves the app as a Function.
const app = createApp();

module.exports = app;
