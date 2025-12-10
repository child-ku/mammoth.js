var mammoth = require('./lib/index');
var path = require('path');

var docxPath = path.join(__dirname, "test/test-data/single-paragraph.docx");

// Test 1: Get non-existent style
mammoth.getUserStyle({path: docxPath}, "Non-existent Style").then(function(result) {
    console.log("Test 1 result:", result);
    console.log("Test 1 passed: result.value is null?", result.value === null);
    console.log("Test 1 messages:", result.messages);
}).catch(function(error) {
    console.error("Test 1 error:", error);
});

// Test 2: Get existing style
// mammoth.getUserStyle({path: docxPath}, "Normal").then(function(result) {
mammoth.getUserStyle({path: docxPath}, "test-style").then(function(result) {
    console.log("\nTest 2 result:", result);
    console.log("Test 2 passed: result.value is not null?", result.value !== null);
    if (result.value) {
        console.log("Style name:", result.value.name);
        console.log("Font size:", result.value.fontSize);
        console.log("Font:", result.value.font);
        console.log("Is bold:", result.value.isBold);
        console.log("Is italic:", result.value.isItalic);
        console.log("Color:", result.value.color);
    }
    console.log("Test 2 messages:", result.messages);
}).catch(function(error) {
    console.error("\nTest 2 error:", error);
});