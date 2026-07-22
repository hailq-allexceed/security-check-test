// EXPECTED: detect-no-csrf-before-method-override
const express = require('express');
const methodOverride = require('method-override');
const csrf = require('csurf');
const app = express();

app.use(methodOverride());
app.use(csrf());
