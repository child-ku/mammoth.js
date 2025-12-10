var assert = require("assert");
var mammoth = require("../lib");
var path = require("path");

describe("getUserStyle", function() {
    it("should return null when style does not exist", function() {
        var testPath = path.join(__dirname, "test-data", "single-paragraph.docx");
        return mammoth.getUserStyle(testPath, "Non-existent Style")
            .then(function(result) {
                assert.strictEqual(result.value, null);
            });
    });
    
    it("should return style information for existing style", function() {
        var testPath = path.join(__dirname, "test-data", "single-paragraph.docx");
        return mammoth.getUserStyle(testPath, "Normal")
            .then(function(result) {
                var style = result.value;
                assert.ok(style);
                assert.strictEqual(style.name, "Normal");
                assert.strictEqual(style.type, "paragraph");
            });
    });
    
    it("should return style properties when available", function() {
        var testPath = path.join(__dirname, "test-data", "strict-format.docx");
        return mammoth.getUserStyle(testPath, "Normal")
            .then(function(result) {
                var style = result.value;
                assert.ok(style);
                assert.strictEqual(style.name, "Normal");
                assert.strictEqual(style.fontSize, 11);
            });
    });
});