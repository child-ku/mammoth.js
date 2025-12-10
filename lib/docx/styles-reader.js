var _ = require("underscore");

exports.readStylesXml = readStylesXml;
exports.Styles = Styles;
exports.defaultStyles = new Styles({}, {}, {}, {});

function Styles(paragraphStyles, characterStyles, tableStyles, numberingStyles) {
    return {
        findParagraphStyleById: function(styleId) {
            return paragraphStyles[styleId];
        },
        findCharacterStyleById: function(styleId) {
            return characterStyles[styleId];
        },
        findTableStyleById: function(styleId) {
            return tableStyles[styleId];
        },
        findNumberingStyleById: function(styleId) {
            return numberingStyles[styleId];
        },
        findStyleByName: function(styleName) {
            // 查找所有类型的样式
            var found = [];
            
            _.each(paragraphStyles, function(style) {
                if (style.name && style.name.toLowerCase() === styleName.toLowerCase()) {
                    found.push(style);
                }
            });
            
            _.each(characterStyles, function(style) {
                if (style.name && style.name.toLowerCase() === styleName.toLowerCase()) {
                    found.push(style);
                }
            });
            
            _.each(tableStyles, function(style) {
                if (style.name && style.name.toLowerCase() === styleName.toLowerCase()) {
                    found.push(style);
                }
            });
            
            // 如果找到多个，返回第一个；如果没有找到，返回null
            return found.length > 0 ? found[0] : null;
        }
    };
}

Styles.EMPTY = new Styles({}, {}, {}, {});

function readStylesXml(root) {
    var paragraphStyles = {};
    var characterStyles = {};
    var tableStyles = {};
    var numberingStyles = {};

    var styles = {
        "paragraph": paragraphStyles,
        "character": characterStyles,
        "table": tableStyles,
        "numbering": numberingStyles
    };

    root.getElementsByTagName("w:style").forEach(function(styleElement) {
        var style = readStyleElement(styleElement);
        var styleSet = styles[style.type];

        // Per 17.7.4.17 style (Style Definition) of ECMA-376 4th edition Part 1:
        //
        // > If multiple style definitions each declare the same value for their
        // > styleId, then the first such instance shall keep its current
        // > identifier with all other instances being reassigned in any manner
        // > desired.
        //
        // For the purpose of conversion, there's no point holding onto styles
        // with reassigned style IDs, so we ignore such style definitions.

        if (styleSet && styleSet[style.styleId] === undefined) {
            styleSet[style.styleId] = style;
        }
    });

    return new Styles(paragraphStyles, characterStyles, tableStyles, numberingStyles);
}

function readStyleElement(styleElement) {
    var type = styleElement.attributes["w:type"];

    if (type === "numbering") {
        return readNumberingStyleElement(type, styleElement);
    } else {
        var styleId = readStyleId(styleElement);
        var name = styleName(styleElement);
        var properties = readStyleProperties(styleElement);
        return _.extend({type: type, styleId: styleId, name: name}, properties);
    }
}

function readStyleProperties(styleElement) {
    var properties = {};
    
    // 读取段落属性
    var pPr = styleElement.firstOrEmpty("w:pPr");
    if (pPr) {
        properties.alignment = pPr.firstOrEmpty("w:jc").attributes["w:val"];
        properties.indent = readParagraphIndent(pPr.firstOrEmpty("w:ind"));
    }
    
    // 读取文字属性
    var rPr = styleElement.firstOrEmpty("w:rPr");
    if (rPr) {
        var fontSizeString = rPr.firstOrEmpty("w:sz").attributes["w:val"];
        // w:sz gives the font size in half points, so halve the value to get the size in points
        properties.fontSize = /^[0-9]+$/.test(fontSizeString) ? parseInt(fontSizeString, 10) / 2 : null;
        properties.font = rPr.firstOrEmpty("w:rFonts").attributes["w:ascii"];
        properties.isBold = readBooleanElement(rPr.first("w:b"));
        properties.isItalic = readBooleanElement(rPr.first("w:i"));
        properties.isUnderline = readUnderline(rPr.first("w:u"));
        properties.isStrikethrough = readBooleanElement(rPr.first("w:strike"));
        
        // 读取字体颜色
        var color = rPr.firstOrEmpty("w:color").attributes["w:val"];
        if (color) {
            properties.color = color.startsWith("#") ? color : (color === "auto" ? null : "#" + color);
        }
    }
    
    return properties;
}

function readBooleanElement(element) {
    return element && (element.attributes["w:val"] !== "false" && element.attributes["w:val"] !== "0");
}

function readUnderline(element) {
    if (!element) {
        return null;
    }
    var val = element.attributes["w:val"];
    return val || "single";
}

function readParagraphIndent(element) {
    var indent = {};
    if (element.attributes["w:left"] !== undefined) {
        indent.left = parseInt(element.attributes["w:left"], 10);
    }
    if (element.attributes["w:right"] !== undefined) {
        indent.right = parseInt(element.attributes["w:right"], 10);
    }
    if (element.attributes["w:firstLine"] !== undefined) {
        indent.firstLine = parseInt(element.attributes["w:firstLine"], 10);
    }
    return Object.keys(indent).length > 0 ? indent : null;
}

function styleName(styleElement) {
    var nameElement = styleElement.first("w:name");
    return nameElement ? nameElement.attributes["w:val"] : null;
}

function readNumberingStyleElement(type, styleElement) {
    var styleId = readStyleId(styleElement);

    var numId = styleElement
        .firstOrEmpty("w:pPr")
        .firstOrEmpty("w:numPr")
        .firstOrEmpty("w:numId")
        .attributes["w:val"];

    return {type: type, numId: numId, styleId: styleId};
}

function readStyleId(styleElement) {
    return styleElement.attributes["w:styleId"];
}
