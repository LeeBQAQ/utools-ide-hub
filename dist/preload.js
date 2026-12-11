"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key2 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/xmlchars/xml/1.0/ed5.js
var require_ed5 = __commonJS({
  "node_modules/xmlchars/xml/1.0/ed5.js"(exports2) {
    "use strict";
    /**
     * Character classes and associated utilities for the 5th edition of XML 1.0.
     *
     * @author Louis-Dominique Dubeau
     * @license MIT
     * @copyright Louis-Dominique Dubeau
     */
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.CHAR = "	\n\r -\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}";
    exports2.S = " 	\r\n";
    exports2.NAME_START_CHAR = ":A-Z_a-z\xC0-\xD6\xD8-\xF6\xF8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u{10000}-\u{EFFFF}";
    exports2.NAME_CHAR = "-" + exports2.NAME_START_CHAR + ".0-9\xB7\u0300-\u036F\u203F-\u2040";
    exports2.CHAR_RE = new RegExp("^[" + exports2.CHAR + "]$", "u");
    exports2.S_RE = new RegExp("^[" + exports2.S + "]+$", "u");
    exports2.NAME_START_CHAR_RE = new RegExp("^[" + exports2.NAME_START_CHAR + "]$", "u");
    exports2.NAME_CHAR_RE = new RegExp("^[" + exports2.NAME_CHAR + "]$", "u");
    exports2.NAME_RE = new RegExp("^[" + exports2.NAME_START_CHAR + "][" + exports2.NAME_CHAR + "]*$", "u");
    exports2.NMTOKEN_RE = new RegExp("^[" + exports2.NAME_CHAR + "]+$", "u");
    var TAB = 9;
    var NL = 10;
    var CR = 13;
    var SPACE = 32;
    exports2.S_LIST = [SPACE, NL, CR, TAB];
    function isChar(c) {
      return c >= SPACE && c <= 55295 || c === NL || c === CR || c === TAB || c >= 57344 && c <= 65533 || c >= 65536 && c <= 1114111;
    }
    exports2.isChar = isChar;
    function isS(c) {
      return c === SPACE || c === NL || c === CR || c === TAB;
    }
    exports2.isS = isS;
    function isNameStartChar(c) {
      return c >= 65 && c <= 90 || c >= 97 && c <= 122 || c === 58 || c === 95 || c === 8204 || c === 8205 || c >= 192 && c <= 214 || c >= 216 && c <= 246 || c >= 248 && c <= 767 || c >= 880 && c <= 893 || c >= 895 && c <= 8191 || c >= 8304 && c <= 8591 || c >= 11264 && c <= 12271 || c >= 12289 && c <= 55295 || c >= 63744 && c <= 64975 || c >= 65008 && c <= 65533 || c >= 65536 && c <= 983039;
    }
    exports2.isNameStartChar = isNameStartChar;
    function isNameChar(c) {
      return isNameStartChar(c) || c >= 48 && c <= 57 || c === 45 || c === 46 || c === 183 || c >= 768 && c <= 879 || c >= 8255 && c <= 8256;
    }
    exports2.isNameChar = isNameChar;
  }
});

// node_modules/xmlchars/xml/1.1/ed2.js
var require_ed2 = __commonJS({
  "node_modules/xmlchars/xml/1.1/ed2.js"(exports2) {
    "use strict";
    /**
     * Character classes and associated utilities for the 2nd edition of XML 1.1.
     *
     * @author Louis-Dominique Dubeau
     * @license MIT
     * @copyright Louis-Dominique Dubeau
     */
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.CHAR = "-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}";
    exports2.RESTRICTED_CHAR = "-\b\v\f-\x7F-\x84\x86-\x9F";
    exports2.S = " 	\r\n";
    exports2.NAME_START_CHAR = ":A-Z_a-z\xC0-\xD6\xD8-\xF6\xF8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u{10000}-\u{EFFFF}";
    exports2.NAME_CHAR = "-" + exports2.NAME_START_CHAR + ".0-9\xB7\u0300-\u036F\u203F-\u2040";
    exports2.CHAR_RE = new RegExp("^[" + exports2.CHAR + "]$", "u");
    exports2.RESTRICTED_CHAR_RE = new RegExp("^[" + exports2.RESTRICTED_CHAR + "]$", "u");
    exports2.S_RE = new RegExp("^[" + exports2.S + "]+$", "u");
    exports2.NAME_START_CHAR_RE = new RegExp("^[" + exports2.NAME_START_CHAR + "]$", "u");
    exports2.NAME_CHAR_RE = new RegExp("^[" + exports2.NAME_CHAR + "]$", "u");
    exports2.NAME_RE = new RegExp("^[" + exports2.NAME_START_CHAR + "][" + exports2.NAME_CHAR + "]*$", "u");
    exports2.NMTOKEN_RE = new RegExp("^[" + exports2.NAME_CHAR + "]+$", "u");
    var TAB = 9;
    var NL = 10;
    var CR = 13;
    var SPACE = 32;
    exports2.S_LIST = [SPACE, NL, CR, TAB];
    function isChar(c) {
      return c >= 1 && c <= 55295 || c >= 57344 && c <= 65533 || c >= 65536 && c <= 1114111;
    }
    exports2.isChar = isChar;
    function isRestrictedChar(c) {
      return c >= 1 && c <= 8 || c === 11 || c === 12 || c >= 14 && c <= 31 || c >= 127 && c <= 132 || c >= 134 && c <= 159;
    }
    exports2.isRestrictedChar = isRestrictedChar;
    function isCharAndNotRestricted(c) {
      return c === 9 || c === 10 || c === 13 || c > 31 && c < 127 || c === 133 || c > 159 && c <= 55295 || c >= 57344 && c <= 65533 || c >= 65536 && c <= 1114111;
    }
    exports2.isCharAndNotRestricted = isCharAndNotRestricted;
    function isS(c) {
      return c === SPACE || c === NL || c === CR || c === TAB;
    }
    exports2.isS = isS;
    function isNameStartChar(c) {
      return c >= 65 && c <= 90 || c >= 97 && c <= 122 || c === 58 || c === 95 || c === 8204 || c === 8205 || c >= 192 && c <= 214 || c >= 216 && c <= 246 || c >= 248 && c <= 767 || c >= 880 && c <= 893 || c >= 895 && c <= 8191 || c >= 8304 && c <= 8591 || c >= 11264 && c <= 12271 || c >= 12289 && c <= 55295 || c >= 63744 && c <= 64975 || c >= 65008 && c <= 65533 || c >= 65536 && c <= 983039;
    }
    exports2.isNameStartChar = isNameStartChar;
    function isNameChar(c) {
      return isNameStartChar(c) || c >= 48 && c <= 57 || c === 45 || c === 46 || c === 183 || c >= 768 && c <= 879 || c >= 8255 && c <= 8256;
    }
    exports2.isNameChar = isNameChar;
  }
});

// node_modules/xmlchars/xmlns/1.0/ed3.js
var require_ed3 = __commonJS({
  "node_modules/xmlchars/xmlns/1.0/ed3.js"(exports2) {
    "use strict";
    /**
     * Character class utilities for XML NS 1.0 edition 3.
     *
     * @author Louis-Dominique Dubeau
     * @license MIT
     * @copyright Louis-Dominique Dubeau
     */
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.NC_NAME_START_CHAR = "A-Z_a-z\xC0-\xD6\xD8-\xF6\xF8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u{10000}-\u{EFFFF}";
    exports2.NC_NAME_CHAR = "-" + exports2.NC_NAME_START_CHAR + ".0-9\xB7\u0300-\u036F\u203F-\u2040";
    exports2.NC_NAME_START_CHAR_RE = new RegExp("^[" + exports2.NC_NAME_START_CHAR + "]$", "u");
    exports2.NC_NAME_CHAR_RE = new RegExp("^[" + exports2.NC_NAME_CHAR + "]$", "u");
    exports2.NC_NAME_RE = new RegExp("^[" + exports2.NC_NAME_START_CHAR + "][" + exports2.NC_NAME_CHAR + "]*$", "u");
    function isNCNameStartChar(c) {
      return c >= 65 && c <= 90 || c === 95 || c >= 97 && c <= 122 || c >= 192 && c <= 214 || c >= 216 && c <= 246 || c >= 248 && c <= 767 || c >= 880 && c <= 893 || c >= 895 && c <= 8191 || c >= 8204 && c <= 8205 || c >= 8304 && c <= 8591 || c >= 11264 && c <= 12271 || c >= 12289 && c <= 55295 || c >= 63744 && c <= 64975 || c >= 65008 && c <= 65533 || c >= 65536 && c <= 983039;
    }
    exports2.isNCNameStartChar = isNCNameStartChar;
    function isNCNameChar(c) {
      return isNCNameStartChar(c) || (c === 45 || c === 46 || c >= 48 && c <= 57 || c === 183 || c >= 768 && c <= 879 || c >= 8255 && c <= 8256);
    }
    exports2.isNCNameChar = isNCNameChar;
  }
});

// node_modules/saxes/saxes.js
var require_saxes = __commonJS({
  "node_modules/saxes/saxes.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.SaxesParser = exports2.EVENTS = void 0;
    var ed5 = require_ed5();
    var ed2 = require_ed2();
    var NSed3 = require_ed3();
    var isS = ed5.isS;
    var isChar10 = ed5.isChar;
    var isNameStartChar = ed5.isNameStartChar;
    var isNameChar = ed5.isNameChar;
    var S_LIST = ed5.S_LIST;
    var NAME_RE = ed5.NAME_RE;
    var isChar11 = ed2.isChar;
    var isNCNameStartChar = NSed3.isNCNameStartChar;
    var isNCNameChar = NSed3.isNCNameChar;
    var NC_NAME_RE = NSed3.NC_NAME_RE;
    var XML_NAMESPACE = "http://www.w3.org/XML/1998/namespace";
    var XMLNS_NAMESPACE = "http://www.w3.org/2000/xmlns/";
    var rootNS = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment
      __proto__: null,
      xml: XML_NAMESPACE,
      xmlns: XMLNS_NAMESPACE
    };
    var XML_ENTITIES = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment
      __proto__: null,
      amp: "&",
      gt: ">",
      lt: "<",
      quot: '"',
      apos: "'"
    };
    var EOC = -1;
    var NL_LIKE = -2;
    var S_BEGIN = 0;
    var S_BEGIN_WHITESPACE = 1;
    var S_DOCTYPE = 2;
    var S_DOCTYPE_QUOTE = 3;
    var S_DTD = 4;
    var S_DTD_QUOTED = 5;
    var S_DTD_OPEN_WAKA = 6;
    var S_DTD_OPEN_WAKA_BANG = 7;
    var S_DTD_COMMENT = 8;
    var S_DTD_COMMENT_ENDING = 9;
    var S_DTD_COMMENT_ENDED = 10;
    var S_DTD_PI = 11;
    var S_DTD_PI_ENDING = 12;
    var S_TEXT = 13;
    var S_ENTITY = 14;
    var S_OPEN_WAKA = 15;
    var S_OPEN_WAKA_BANG = 16;
    var S_COMMENT = 17;
    var S_COMMENT_ENDING = 18;
    var S_COMMENT_ENDED = 19;
    var S_CDATA = 20;
    var S_CDATA_ENDING = 21;
    var S_CDATA_ENDING_2 = 22;
    var S_PI_FIRST_CHAR = 23;
    var S_PI_REST = 24;
    var S_PI_BODY = 25;
    var S_PI_ENDING = 26;
    var S_XML_DECL_NAME_START = 27;
    var S_XML_DECL_NAME = 28;
    var S_XML_DECL_EQ = 29;
    var S_XML_DECL_VALUE_START = 30;
    var S_XML_DECL_VALUE = 31;
    var S_XML_DECL_SEPARATOR = 32;
    var S_XML_DECL_ENDING = 33;
    var S_OPEN_TAG = 34;
    var S_OPEN_TAG_SLASH = 35;
    var S_ATTRIB = 36;
    var S_ATTRIB_NAME = 37;
    var S_ATTRIB_NAME_SAW_WHITE = 38;
    var S_ATTRIB_VALUE = 39;
    var S_ATTRIB_VALUE_QUOTED = 40;
    var S_ATTRIB_VALUE_CLOSED = 41;
    var S_ATTRIB_VALUE_UNQUOTED = 42;
    var S_CLOSE_TAG = 43;
    var S_CLOSE_TAG_SAW_WHITE = 44;
    var TAB = 9;
    var NL = 10;
    var CR = 13;
    var SPACE = 32;
    var BANG = 33;
    var DQUOTE = 34;
    var AMP = 38;
    var SQUOTE = 39;
    var MINUS = 45;
    var FORWARD_SLASH = 47;
    var SEMICOLON = 59;
    var LESS = 60;
    var EQUAL = 61;
    var GREATER = 62;
    var QUESTION = 63;
    var OPEN_BRACKET = 91;
    var CLOSE_BRACKET = 93;
    var NEL = 133;
    var LS = 8232;
    var isQuote = (c) => c === DQUOTE || c === SQUOTE;
    var QUOTES = [DQUOTE, SQUOTE];
    var DOCTYPE_TERMINATOR = [...QUOTES, OPEN_BRACKET, GREATER];
    var DTD_TERMINATOR = [...QUOTES, LESS, CLOSE_BRACKET];
    var XML_DECL_NAME_TERMINATOR = [EQUAL, QUESTION, ...S_LIST];
    var ATTRIB_VALUE_UNQUOTED_TERMINATOR = [...S_LIST, GREATER, AMP, LESS];
    function nsPairCheck(parser, prefix, uri) {
      switch (prefix) {
        case "xml":
          if (uri !== XML_NAMESPACE) {
            parser.fail(`xml prefix must be bound to ${XML_NAMESPACE}.`);
          }
          break;
        case "xmlns":
          if (uri !== XMLNS_NAMESPACE) {
            parser.fail(`xmlns prefix must be bound to ${XMLNS_NAMESPACE}.`);
          }
          break;
        default:
      }
      switch (uri) {
        case XMLNS_NAMESPACE:
          parser.fail(prefix === "" ? `the default namespace may not be set to ${uri}.` : `may not assign a prefix (even "xmlns") to the URI ${XMLNS_NAMESPACE}.`);
          break;
        case XML_NAMESPACE:
          switch (prefix) {
            case "xml":
              break;
            case "":
              parser.fail(`the default namespace may not be set to ${uri}.`);
              break;
            default:
              parser.fail("may not assign the xml namespace to another prefix.");
          }
          break;
        default:
      }
    }
    function nsMappingCheck(parser, mapping) {
      for (const local of Object.keys(mapping)) {
        nsPairCheck(parser, local, mapping[local]);
      }
    }
    var isNCName = (name) => NC_NAME_RE.test(name);
    var isName = (name) => NAME_RE.test(name);
    var FORBIDDEN_START = 0;
    var FORBIDDEN_BRACKET = 1;
    var FORBIDDEN_BRACKET_BRACKET = 2;
    exports2.EVENTS = [
      "xmldecl",
      "text",
      "processinginstruction",
      "doctype",
      "comment",
      "opentagstart",
      "attribute",
      "opentag",
      "closetag",
      "cdata",
      "error",
      "end",
      "ready"
    ];
    var EVENT_NAME_TO_HANDLER_NAME = {
      xmldecl: "xmldeclHandler",
      text: "textHandler",
      processinginstruction: "piHandler",
      doctype: "doctypeHandler",
      comment: "commentHandler",
      opentagstart: "openTagStartHandler",
      attribute: "attributeHandler",
      opentag: "openTagHandler",
      closetag: "closeTagHandler",
      cdata: "cdataHandler",
      error: "errorHandler",
      end: "endHandler",
      ready: "readyHandler"
    };
    var SaxesParser2 = class {
      /**
       * @param opt The parser options.
       */
      constructor(opt) {
        this.opt = opt !== null && opt !== void 0 ? opt : {};
        this.fragmentOpt = !!this.opt.fragment;
        const xmlnsOpt = this.xmlnsOpt = !!this.opt.xmlns;
        this.trackPosition = this.opt.position !== false;
        this.fileName = this.opt.fileName;
        if (xmlnsOpt) {
          this.nameStartCheck = isNCNameStartChar;
          this.nameCheck = isNCNameChar;
          this.isName = isNCName;
          this.processAttribs = this.processAttribsNS;
          this.pushAttrib = this.pushAttribNS;
          this.ns = Object.assign({ __proto__: null }, rootNS);
          const additional = this.opt.additionalNamespaces;
          if (additional != null) {
            nsMappingCheck(this, additional);
            Object.assign(this.ns, additional);
          }
        } else {
          this.nameStartCheck = isNameStartChar;
          this.nameCheck = isNameChar;
          this.isName = isName;
          this.processAttribs = this.processAttribsPlain;
          this.pushAttrib = this.pushAttribPlain;
        }
        this.stateTable = [
          /* eslint-disable @typescript-eslint/unbound-method */
          this.sBegin,
          this.sBeginWhitespace,
          this.sDoctype,
          this.sDoctypeQuote,
          this.sDTD,
          this.sDTDQuoted,
          this.sDTDOpenWaka,
          this.sDTDOpenWakaBang,
          this.sDTDComment,
          this.sDTDCommentEnding,
          this.sDTDCommentEnded,
          this.sDTDPI,
          this.sDTDPIEnding,
          this.sText,
          this.sEntity,
          this.sOpenWaka,
          this.sOpenWakaBang,
          this.sComment,
          this.sCommentEnding,
          this.sCommentEnded,
          this.sCData,
          this.sCDataEnding,
          this.sCDataEnding2,
          this.sPIFirstChar,
          this.sPIRest,
          this.sPIBody,
          this.sPIEnding,
          this.sXMLDeclNameStart,
          this.sXMLDeclName,
          this.sXMLDeclEq,
          this.sXMLDeclValueStart,
          this.sXMLDeclValue,
          this.sXMLDeclSeparator,
          this.sXMLDeclEnding,
          this.sOpenTag,
          this.sOpenTagSlash,
          this.sAttrib,
          this.sAttribName,
          this.sAttribNameSawWhite,
          this.sAttribValue,
          this.sAttribValueQuoted,
          this.sAttribValueClosed,
          this.sAttribValueUnquoted,
          this.sCloseTag,
          this.sCloseTagSawWhite
          /* eslint-enable @typescript-eslint/unbound-method */
        ];
        this._init();
      }
      /**
       * Indicates whether or not the parser is closed. If ``true``, wait for
       * the ``ready`` event to write again.
       */
      get closed() {
        return this._closed;
      }
      _init() {
        var _a;
        this.openWakaBang = "";
        this.text = "";
        this.name = "";
        this.piTarget = "";
        this.entity = "";
        this.q = null;
        this.tags = [];
        this.tag = null;
        this.topNS = null;
        this.chunk = "";
        this.chunkPosition = 0;
        this.i = 0;
        this.prevI = 0;
        this.carriedFromPrevious = void 0;
        this.forbiddenState = FORBIDDEN_START;
        this.attribList = [];
        const { fragmentOpt } = this;
        this.state = fragmentOpt ? S_TEXT : S_BEGIN;
        this.reportedTextBeforeRoot = this.reportedTextAfterRoot = this.closedRoot = this.sawRoot = fragmentOpt;
        this.xmlDeclPossible = !fragmentOpt;
        this.xmlDeclExpects = ["version"];
        this.entityReturnState = void 0;
        let { defaultXMLVersion } = this.opt;
        if (defaultXMLVersion === void 0) {
          if (this.opt.forceXMLVersion === true) {
            throw new Error("forceXMLVersion set but defaultXMLVersion is not set");
          }
          defaultXMLVersion = "1.0";
        }
        this.setXMLVersion(defaultXMLVersion);
        this.positionAtNewLine = 0;
        this.doctype = false;
        this._closed = false;
        this.xmlDecl = {
          version: void 0,
          encoding: void 0,
          standalone: void 0
        };
        this.line = 1;
        this.column = 0;
        this.ENTITIES = Object.create(XML_ENTITIES);
        (_a = this.readyHandler) === null || _a === void 0 ? void 0 : _a.call(this);
      }
      /**
       * The stream position the parser is currently looking at. This field is
       * zero-based.
       *
       * This field is not based on counting Unicode characters but is to be
       * interpreted as a plain index into a JavaScript string.
       */
      get position() {
        return this.chunkPosition + this.i;
      }
      /**
       * The column number of the next character to be read by the parser.  *
       * This field is zero-based. (The first column in a line is 0.)
       *
       * This field reports the index at which the next character would be in the
       * line if the line were represented as a JavaScript string.  Note that this
       * *can* be different to a count based on the number of *Unicode characters*
       * due to how JavaScript handles astral plane characters.
       *
       * See [[column]] for a number that corresponds to a count of Unicode
       * characters.
       */
      get columnIndex() {
        return this.position - this.positionAtNewLine;
      }
      /**
       * Set an event listener on an event. The parser supports one handler per
       * event type. If you try to set an event handler over an existing handler,
       * the old handler is silently overwritten.
       *
       * @param name The event to listen to.
       *
       * @param handler The handler to set.
       */
      on(name, handler) {
        this[EVENT_NAME_TO_HANDLER_NAME[name]] = handler;
      }
      /**
       * Unset an event handler.
       *
       * @parma name The event to stop listening to.
       */
      off(name) {
        this[EVENT_NAME_TO_HANDLER_NAME[name]] = void 0;
      }
      /**
       * Make an error object. The error object will have a message that contains
       * the ``fileName`` option passed at the creation of the parser. If position
       * tracking was turned on, it will also have line and column number
       * information.
       *
       * @param message The message describing the error to report.
       *
       * @returns An error object with a properly formatted message.
       */
      makeError(message) {
        var _a;
        let msg = (_a = this.fileName) !== null && _a !== void 0 ? _a : "";
        if (this.trackPosition) {
          if (msg.length > 0) {
            msg += ":";
          }
          msg += `${this.line}:${this.column}`;
        }
        if (msg.length > 0) {
          msg += ": ";
        }
        return new Error(msg + message);
      }
      /**
       * Report a parsing error. This method is made public so that client code may
       * check for issues that are outside the scope of this project and can report
       * errors.
       *
       * @param message The error to report.
       *
       * @returns this
       */
      fail(message) {
        const err = this.makeError(message);
        const handler = this.errorHandler;
        if (handler === void 0) {
          throw err;
        } else {
          handler(err);
        }
        return this;
      }
      /**
       * Write a XML data to the parser.
       *
       * @param chunk The XML data to write.
       *
       * @returns this
       */
      // We do need object for the type here. Yes, it often causes problems
      // but not in this case.
      write(chunk) {
        if (this.closed) {
          return this.fail("cannot write after close; assign an onready handler.");
        }
        let end = false;
        if (chunk === null) {
          end = true;
          chunk = "";
        } else if (typeof chunk === "object") {
          chunk = chunk.toString();
        }
        if (this.carriedFromPrevious !== void 0) {
          chunk = `${this.carriedFromPrevious}${chunk}`;
          this.carriedFromPrevious = void 0;
        }
        let limit2 = chunk.length;
        const lastCode = chunk.charCodeAt(limit2 - 1);
        if (!end && // A trailing CR or surrogate must be carried over to the next
        // chunk.
        (lastCode === CR || lastCode >= 55296 && lastCode <= 56319)) {
          this.carriedFromPrevious = chunk[limit2 - 1];
          limit2--;
          chunk = chunk.slice(0, limit2);
        }
        const { stateTable } = this;
        this.chunk = chunk;
        this.i = 0;
        while (this.i < limit2) {
          stateTable[this.state].call(this);
        }
        this.chunkPosition += limit2;
        return end ? this.end() : this;
      }
      /**
       * Close the current stream. Perform final well-formedness checks and reset
       * the parser tstate.
       *
       * @returns this
       */
      close() {
        return this.write(null);
      }
      /**
       * Get a single code point out of the current chunk. This updates the current
       * position if we do position tracking.
       *
       * This is the algorithm to use for XML 1.0.
       *
       * @returns The character read.
       */
      getCode10() {
        const { chunk, i } = this;
        this.prevI = i;
        this.i = i + 1;
        if (i >= chunk.length) {
          return EOC;
        }
        const code = chunk.charCodeAt(i);
        this.column++;
        if (code < 55296) {
          if (code >= SPACE || code === TAB) {
            return code;
          }
          switch (code) {
            case NL:
              this.line++;
              this.column = 0;
              this.positionAtNewLine = this.position;
              return NL;
            case CR:
              if (chunk.charCodeAt(i + 1) === NL) {
                this.i = i + 2;
              }
              this.line++;
              this.column = 0;
              this.positionAtNewLine = this.position;
              return NL_LIKE;
            default:
              this.fail("disallowed character.");
              return code;
          }
        }
        if (code > 56319) {
          if (!(code >= 57344 && code <= 65533)) {
            this.fail("disallowed character.");
          }
          return code;
        }
        const final = 65536 + (code - 55296) * 1024 + (chunk.charCodeAt(i + 1) - 56320);
        this.i = i + 2;
        if (final > 1114111) {
          this.fail("disallowed character.");
        }
        return final;
      }
      /**
       * Get a single code point out of the current chunk. This updates the current
       * position if we do position tracking.
       *
       * This is the algorithm to use for XML 1.1.
       *
       * @returns {number} The character read.
       */
      getCode11() {
        const { chunk, i } = this;
        this.prevI = i;
        this.i = i + 1;
        if (i >= chunk.length) {
          return EOC;
        }
        const code = chunk.charCodeAt(i);
        this.column++;
        if (code < 55296) {
          if (code > 31 && code < 127 || code > 159 && code !== LS || code === TAB) {
            return code;
          }
          switch (code) {
            case NL:
              this.line++;
              this.column = 0;
              this.positionAtNewLine = this.position;
              return NL;
            case CR: {
              const next = chunk.charCodeAt(i + 1);
              if (next === NL || next === NEL) {
                this.i = i + 2;
              }
            }
            /* yes, fall through */
            case NEL:
            // 0x85
            case LS:
              this.line++;
              this.column = 0;
              this.positionAtNewLine = this.position;
              return NL_LIKE;
            default:
              this.fail("disallowed character.");
              return code;
          }
        }
        if (code > 56319) {
          if (!(code >= 57344 && code <= 65533)) {
            this.fail("disallowed character.");
          }
          return code;
        }
        const final = 65536 + (code - 55296) * 1024 + (chunk.charCodeAt(i + 1) - 56320);
        this.i = i + 2;
        if (final > 1114111) {
          this.fail("disallowed character.");
        }
        return final;
      }
      /**
       * Like ``getCode`` but with the return value normalized so that ``NL`` is
       * returned for ``NL_LIKE``.
       */
      getCodeNorm() {
        const c = this.getCode();
        return c === NL_LIKE ? NL : c;
      }
      unget() {
        this.i = this.prevI;
        this.column--;
      }
      /**
       * Capture characters into a buffer until encountering one of a set of
       * characters.
       *
       * @param chars An array of codepoints. Encountering a character in the array
       * ends the capture. (``chars`` may safely contain ``NL``.)
       *
       * @return The character code that made the capture end, or ``EOC`` if we hit
       * the end of the chunk. The return value cannot be NL_LIKE: NL is returned
       * instead.
       */
      captureTo(chars) {
        let { i: start } = this;
        const { chunk } = this;
        while (true) {
          const c = this.getCode();
          const isNLLike = c === NL_LIKE;
          const final = isNLLike ? NL : c;
          if (final === EOC || chars.includes(final)) {
            this.text += chunk.slice(start, this.prevI);
            return final;
          }
          if (isNLLike) {
            this.text += `${chunk.slice(start, this.prevI)}
`;
            start = this.i;
          }
        }
      }
      /**
       * Capture characters into a buffer until encountering a character.
       *
       * @param char The codepoint that ends the capture. **NOTE ``char`` MAY NOT
       * CONTAIN ``NL``.** Passing ``NL`` will result in buggy behavior.
       *
       * @return ``true`` if we ran into the character. Otherwise, we ran into the
       * end of the current chunk.
       */
      captureToChar(char) {
        let { i: start } = this;
        const { chunk } = this;
        while (true) {
          let c = this.getCode();
          switch (c) {
            case NL_LIKE:
              this.text += `${chunk.slice(start, this.prevI)}
`;
              start = this.i;
              c = NL;
              break;
            case EOC:
              this.text += chunk.slice(start);
              return false;
            default:
          }
          if (c === char) {
            this.text += chunk.slice(start, this.prevI);
            return true;
          }
        }
      }
      /**
       * Capture characters that satisfy ``isNameChar`` into the ``name`` field of
       * this parser.
       *
       * @return The character code that made the test fail, or ``EOC`` if we hit
       * the end of the chunk. The return value cannot be NL_LIKE: NL is returned
       * instead.
       */
      captureNameChars() {
        const { chunk, i: start } = this;
        while (true) {
          const c = this.getCode();
          if (c === EOC) {
            this.name += chunk.slice(start);
            return EOC;
          }
          if (!isNameChar(c)) {
            this.name += chunk.slice(start, this.prevI);
            return c === NL_LIKE ? NL : c;
          }
        }
      }
      /**
       * Skip white spaces.
       *
       * @return The character that ended the skip, or ``EOC`` if we hit
       * the end of the chunk. The return value cannot be NL_LIKE: NL is returned
       * instead.
       */
      skipSpaces() {
        while (true) {
          const c = this.getCodeNorm();
          if (c === EOC || !isS(c)) {
            return c;
          }
        }
      }
      setXMLVersion(version2) {
        this.currentXMLVersion = version2;
        if (version2 === "1.0") {
          this.isChar = isChar10;
          this.getCode = this.getCode10;
        } else {
          this.isChar = isChar11;
          this.getCode = this.getCode11;
        }
      }
      // STATE ENGINE METHODS
      // This needs to be a state separate from S_BEGIN_WHITESPACE because we want
      // to be sure never to come back to this state later.
      sBegin() {
        if (this.chunk.charCodeAt(0) === 65279) {
          this.i++;
          this.column++;
        }
        this.state = S_BEGIN_WHITESPACE;
      }
      sBeginWhitespace() {
        const iBefore = this.i;
        const c = this.skipSpaces();
        if (this.prevI !== iBefore) {
          this.xmlDeclPossible = false;
        }
        switch (c) {
          case LESS:
            this.state = S_OPEN_WAKA;
            if (this.text.length !== 0) {
              throw new Error("no-empty text at start");
            }
            break;
          case EOC:
            break;
          default:
            this.unget();
            this.state = S_TEXT;
            this.xmlDeclPossible = false;
        }
      }
      sDoctype() {
        var _a;
        const c = this.captureTo(DOCTYPE_TERMINATOR);
        switch (c) {
          case GREATER: {
            (_a = this.doctypeHandler) === null || _a === void 0 ? void 0 : _a.call(this, this.text);
            this.text = "";
            this.state = S_TEXT;
            this.doctype = true;
            break;
          }
          case EOC:
            break;
          default:
            this.text += String.fromCodePoint(c);
            if (c === OPEN_BRACKET) {
              this.state = S_DTD;
            } else if (isQuote(c)) {
              this.state = S_DOCTYPE_QUOTE;
              this.q = c;
            }
        }
      }
      sDoctypeQuote() {
        const q = this.q;
        if (this.captureToChar(q)) {
          this.text += String.fromCodePoint(q);
          this.q = null;
          this.state = S_DOCTYPE;
        }
      }
      sDTD() {
        const c = this.captureTo(DTD_TERMINATOR);
        if (c === EOC) {
          return;
        }
        this.text += String.fromCodePoint(c);
        if (c === CLOSE_BRACKET) {
          this.state = S_DOCTYPE;
        } else if (c === LESS) {
          this.state = S_DTD_OPEN_WAKA;
        } else if (isQuote(c)) {
          this.state = S_DTD_QUOTED;
          this.q = c;
        }
      }
      sDTDQuoted() {
        const q = this.q;
        if (this.captureToChar(q)) {
          this.text += String.fromCodePoint(q);
          this.state = S_DTD;
          this.q = null;
        }
      }
      sDTDOpenWaka() {
        const c = this.getCodeNorm();
        this.text += String.fromCodePoint(c);
        switch (c) {
          case BANG:
            this.state = S_DTD_OPEN_WAKA_BANG;
            this.openWakaBang = "";
            break;
          case QUESTION:
            this.state = S_DTD_PI;
            break;
          default:
            this.state = S_DTD;
        }
      }
      sDTDOpenWakaBang() {
        const char = String.fromCodePoint(this.getCodeNorm());
        const owb = this.openWakaBang += char;
        this.text += char;
        if (owb !== "-") {
          this.state = owb === "--" ? S_DTD_COMMENT : S_DTD;
          this.openWakaBang = "";
        }
      }
      sDTDComment() {
        if (this.captureToChar(MINUS)) {
          this.text += "-";
          this.state = S_DTD_COMMENT_ENDING;
        }
      }
      sDTDCommentEnding() {
        const c = this.getCodeNorm();
        this.text += String.fromCodePoint(c);
        this.state = c === MINUS ? S_DTD_COMMENT_ENDED : S_DTD_COMMENT;
      }
      sDTDCommentEnded() {
        const c = this.getCodeNorm();
        this.text += String.fromCodePoint(c);
        if (c === GREATER) {
          this.state = S_DTD;
        } else {
          this.fail("malformed comment.");
          this.state = S_DTD_COMMENT;
        }
      }
      sDTDPI() {
        if (this.captureToChar(QUESTION)) {
          this.text += "?";
          this.state = S_DTD_PI_ENDING;
        }
      }
      sDTDPIEnding() {
        const c = this.getCodeNorm();
        this.text += String.fromCodePoint(c);
        if (c === GREATER) {
          this.state = S_DTD;
        }
      }
      sText() {
        if (this.tags.length !== 0) {
          this.handleTextInRoot();
        } else {
          this.handleTextOutsideRoot();
        }
      }
      sEntity() {
        let { i: start } = this;
        const { chunk } = this;
        loop:
          while (true) {
            switch (this.getCode()) {
              case NL_LIKE:
                this.entity += `${chunk.slice(start, this.prevI)}
`;
                start = this.i;
                break;
              case SEMICOLON: {
                const { entityReturnState } = this;
                const entity = this.entity + chunk.slice(start, this.prevI);
                this.state = entityReturnState;
                let parsed;
                if (entity === "") {
                  this.fail("empty entity name.");
                  parsed = "&;";
                } else {
                  parsed = this.parseEntity(entity);
                  this.entity = "";
                }
                if (entityReturnState !== S_TEXT || this.textHandler !== void 0) {
                  this.text += parsed;
                }
                break loop;
              }
              case EOC:
                this.entity += chunk.slice(start);
                break loop;
              default:
            }
          }
      }
      sOpenWaka() {
        const c = this.getCode();
        if (isNameStartChar(c)) {
          this.state = S_OPEN_TAG;
          this.unget();
          this.xmlDeclPossible = false;
        } else {
          switch (c) {
            case FORWARD_SLASH:
              this.state = S_CLOSE_TAG;
              this.xmlDeclPossible = false;
              break;
            case BANG:
              this.state = S_OPEN_WAKA_BANG;
              this.openWakaBang = "";
              this.xmlDeclPossible = false;
              break;
            case QUESTION:
              this.state = S_PI_FIRST_CHAR;
              break;
            default:
              this.fail("disallowed character in tag name");
              this.state = S_TEXT;
              this.xmlDeclPossible = false;
          }
        }
      }
      sOpenWakaBang() {
        this.openWakaBang += String.fromCodePoint(this.getCodeNorm());
        switch (this.openWakaBang) {
          case "[CDATA[":
            if (!this.sawRoot && !this.reportedTextBeforeRoot) {
              this.fail("text data outside of root node.");
              this.reportedTextBeforeRoot = true;
            }
            if (this.closedRoot && !this.reportedTextAfterRoot) {
              this.fail("text data outside of root node.");
              this.reportedTextAfterRoot = true;
            }
            this.state = S_CDATA;
            this.openWakaBang = "";
            break;
          case "--":
            this.state = S_COMMENT;
            this.openWakaBang = "";
            break;
          case "DOCTYPE":
            this.state = S_DOCTYPE;
            if (this.doctype || this.sawRoot) {
              this.fail("inappropriately located doctype declaration.");
            }
            this.openWakaBang = "";
            break;
          default:
            if (this.openWakaBang.length >= 7) {
              this.fail("incorrect syntax.");
            }
        }
      }
      sComment() {
        if (this.captureToChar(MINUS)) {
          this.state = S_COMMENT_ENDING;
        }
      }
      sCommentEnding() {
        var _a;
        const c = this.getCodeNorm();
        if (c === MINUS) {
          this.state = S_COMMENT_ENDED;
          (_a = this.commentHandler) === null || _a === void 0 ? void 0 : _a.call(this, this.text);
          this.text = "";
        } else {
          this.text += `-${String.fromCodePoint(c)}`;
          this.state = S_COMMENT;
        }
      }
      sCommentEnded() {
        const c = this.getCodeNorm();
        if (c !== GREATER) {
          this.fail("malformed comment.");
          this.text += `--${String.fromCodePoint(c)}`;
          this.state = S_COMMENT;
        } else {
          this.state = S_TEXT;
        }
      }
      sCData() {
        if (this.captureToChar(CLOSE_BRACKET)) {
          this.state = S_CDATA_ENDING;
        }
      }
      sCDataEnding() {
        const c = this.getCodeNorm();
        if (c === CLOSE_BRACKET) {
          this.state = S_CDATA_ENDING_2;
        } else {
          this.text += `]${String.fromCodePoint(c)}`;
          this.state = S_CDATA;
        }
      }
      sCDataEnding2() {
        var _a;
        const c = this.getCodeNorm();
        switch (c) {
          case GREATER: {
            (_a = this.cdataHandler) === null || _a === void 0 ? void 0 : _a.call(this, this.text);
            this.text = "";
            this.state = S_TEXT;
            break;
          }
          case CLOSE_BRACKET:
            this.text += "]";
            break;
          default:
            this.text += `]]${String.fromCodePoint(c)}`;
            this.state = S_CDATA;
        }
      }
      // We need this separate state to check the first character fo the pi target
      // with this.nameStartCheck which allows less characters than this.nameCheck.
      sPIFirstChar() {
        const c = this.getCodeNorm();
        if (this.nameStartCheck(c)) {
          this.piTarget += String.fromCodePoint(c);
          this.state = S_PI_REST;
        } else if (c === QUESTION || isS(c)) {
          this.fail("processing instruction without a target.");
          this.state = c === QUESTION ? S_PI_ENDING : S_PI_BODY;
        } else {
          this.fail("disallowed character in processing instruction name.");
          this.piTarget += String.fromCodePoint(c);
          this.state = S_PI_REST;
        }
      }
      sPIRest() {
        const { chunk, i: start } = this;
        while (true) {
          const c = this.getCodeNorm();
          if (c === EOC) {
            this.piTarget += chunk.slice(start);
            return;
          }
          if (!this.nameCheck(c)) {
            this.piTarget += chunk.slice(start, this.prevI);
            const isQuestion = c === QUESTION;
            if (isQuestion || isS(c)) {
              if (this.piTarget === "xml") {
                if (!this.xmlDeclPossible) {
                  this.fail("an XML declaration must be at the start of the document.");
                }
                this.state = isQuestion ? S_XML_DECL_ENDING : S_XML_DECL_NAME_START;
              } else {
                this.state = isQuestion ? S_PI_ENDING : S_PI_BODY;
              }
            } else {
              this.fail("disallowed character in processing instruction name.");
              this.piTarget += String.fromCodePoint(c);
            }
            break;
          }
        }
      }
      sPIBody() {
        if (this.text.length === 0) {
          const c = this.getCodeNorm();
          if (c === QUESTION) {
            this.state = S_PI_ENDING;
          } else if (!isS(c)) {
            this.text = String.fromCodePoint(c);
          }
        } else if (this.captureToChar(QUESTION)) {
          this.state = S_PI_ENDING;
        }
      }
      sPIEnding() {
        var _a;
        const c = this.getCodeNorm();
        if (c === GREATER) {
          const { piTarget } = this;
          if (piTarget.toLowerCase() === "xml") {
            this.fail("the XML declaration must appear at the start of the document.");
          }
          (_a = this.piHandler) === null || _a === void 0 ? void 0 : _a.call(this, {
            target: piTarget,
            body: this.text
          });
          this.piTarget = this.text = "";
          this.state = S_TEXT;
        } else if (c === QUESTION) {
          this.text += "?";
        } else {
          this.text += `?${String.fromCodePoint(c)}`;
          this.state = S_PI_BODY;
        }
        this.xmlDeclPossible = false;
      }
      sXMLDeclNameStart() {
        const c = this.skipSpaces();
        if (c === QUESTION) {
          this.state = S_XML_DECL_ENDING;
          return;
        }
        if (c !== EOC) {
          this.state = S_XML_DECL_NAME;
          this.name = String.fromCodePoint(c);
        }
      }
      sXMLDeclName() {
        const c = this.captureTo(XML_DECL_NAME_TERMINATOR);
        if (c === QUESTION) {
          this.state = S_XML_DECL_ENDING;
          this.name += this.text;
          this.text = "";
          this.fail("XML declaration is incomplete.");
          return;
        }
        if (!(isS(c) || c === EQUAL)) {
          return;
        }
        this.name += this.text;
        this.text = "";
        if (!this.xmlDeclExpects.includes(this.name)) {
          switch (this.name.length) {
            case 0:
              this.fail("did not expect any more name/value pairs.");
              break;
            case 1:
              this.fail(`expected the name ${this.xmlDeclExpects[0]}.`);
              break;
            default:
              this.fail(`expected one of ${this.xmlDeclExpects.join(", ")}`);
          }
        }
        this.state = c === EQUAL ? S_XML_DECL_VALUE_START : S_XML_DECL_EQ;
      }
      sXMLDeclEq() {
        const c = this.getCodeNorm();
        if (c === QUESTION) {
          this.state = S_XML_DECL_ENDING;
          this.fail("XML declaration is incomplete.");
          return;
        }
        if (isS(c)) {
          return;
        }
        if (c !== EQUAL) {
          this.fail("value required.");
        }
        this.state = S_XML_DECL_VALUE_START;
      }
      sXMLDeclValueStart() {
        const c = this.getCodeNorm();
        if (c === QUESTION) {
          this.state = S_XML_DECL_ENDING;
          this.fail("XML declaration is incomplete.");
          return;
        }
        if (isS(c)) {
          return;
        }
        if (!isQuote(c)) {
          this.fail("value must be quoted.");
          this.q = SPACE;
        } else {
          this.q = c;
        }
        this.state = S_XML_DECL_VALUE;
      }
      sXMLDeclValue() {
        const c = this.captureTo([this.q, QUESTION]);
        if (c === QUESTION) {
          this.state = S_XML_DECL_ENDING;
          this.text = "";
          this.fail("XML declaration is incomplete.");
          return;
        }
        if (c === EOC) {
          return;
        }
        const value = this.text;
        this.text = "";
        switch (this.name) {
          case "version": {
            this.xmlDeclExpects = ["encoding", "standalone"];
            const version2 = value;
            this.xmlDecl.version = version2;
            if (!/^1\.[0-9]+$/.test(version2)) {
              this.fail("version number must match /^1\\.[0-9]+$/.");
            } else if (!this.opt.forceXMLVersion) {
              this.setXMLVersion(version2);
            }
            break;
          }
          case "encoding":
            if (!/^[A-Za-z][A-Za-z0-9._-]*$/.test(value)) {
              this.fail("encoding value must match /^[A-Za-z0-9][A-Za-z0-9._-]*$/.");
            }
            this.xmlDeclExpects = ["standalone"];
            this.xmlDecl.encoding = value;
            break;
          case "standalone":
            if (value !== "yes" && value !== "no") {
              this.fail('standalone value must match "yes" or "no".');
            }
            this.xmlDeclExpects = [];
            this.xmlDecl.standalone = value;
            break;
          default:
        }
        this.name = "";
        this.state = S_XML_DECL_SEPARATOR;
      }
      sXMLDeclSeparator() {
        const c = this.getCodeNorm();
        if (c === QUESTION) {
          this.state = S_XML_DECL_ENDING;
          return;
        }
        if (!isS(c)) {
          this.fail("whitespace required.");
          this.unget();
        }
        this.state = S_XML_DECL_NAME_START;
      }
      sXMLDeclEnding() {
        var _a;
        const c = this.getCodeNorm();
        if (c === GREATER) {
          if (this.piTarget !== "xml") {
            this.fail("processing instructions are not allowed before root.");
          } else if (this.name !== "version" && this.xmlDeclExpects.includes("version")) {
            this.fail("XML declaration must contain a version.");
          }
          (_a = this.xmldeclHandler) === null || _a === void 0 ? void 0 : _a.call(this, this.xmlDecl);
          this.name = "";
          this.piTarget = this.text = "";
          this.state = S_TEXT;
        } else {
          this.fail("The character ? is disallowed anywhere in XML declarations.");
        }
        this.xmlDeclPossible = false;
      }
      sOpenTag() {
        var _a;
        const c = this.captureNameChars();
        if (c === EOC) {
          return;
        }
        const tag = this.tag = {
          name: this.name,
          attributes: /* @__PURE__ */ Object.create(null)
        };
        this.name = "";
        if (this.xmlnsOpt) {
          this.topNS = tag.ns = /* @__PURE__ */ Object.create(null);
        }
        (_a = this.openTagStartHandler) === null || _a === void 0 ? void 0 : _a.call(this, tag);
        this.sawRoot = true;
        if (!this.fragmentOpt && this.closedRoot) {
          this.fail("documents may contain only one root.");
        }
        switch (c) {
          case GREATER:
            this.openTag();
            break;
          case FORWARD_SLASH:
            this.state = S_OPEN_TAG_SLASH;
            break;
          default:
            if (!isS(c)) {
              this.fail("disallowed character in tag name.");
            }
            this.state = S_ATTRIB;
        }
      }
      sOpenTagSlash() {
        if (this.getCode() === GREATER) {
          this.openSelfClosingTag();
        } else {
          this.fail("forward-slash in opening tag not followed by >.");
          this.state = S_ATTRIB;
        }
      }
      sAttrib() {
        const c = this.skipSpaces();
        if (c === EOC) {
          return;
        }
        if (isNameStartChar(c)) {
          this.unget();
          this.state = S_ATTRIB_NAME;
        } else if (c === GREATER) {
          this.openTag();
        } else if (c === FORWARD_SLASH) {
          this.state = S_OPEN_TAG_SLASH;
        } else {
          this.fail("disallowed character in attribute name.");
        }
      }
      sAttribName() {
        const c = this.captureNameChars();
        if (c === EQUAL) {
          this.state = S_ATTRIB_VALUE;
        } else if (isS(c)) {
          this.state = S_ATTRIB_NAME_SAW_WHITE;
        } else if (c === GREATER) {
          this.fail("attribute without value.");
          this.pushAttrib(this.name, this.name);
          this.name = this.text = "";
          this.openTag();
        } else if (c !== EOC) {
          this.fail("disallowed character in attribute name.");
        }
      }
      sAttribNameSawWhite() {
        const c = this.skipSpaces();
        switch (c) {
          case EOC:
            return;
          case EQUAL:
            this.state = S_ATTRIB_VALUE;
            break;
          default:
            this.fail("attribute without value.");
            this.text = "";
            this.name = "";
            if (c === GREATER) {
              this.openTag();
            } else if (isNameStartChar(c)) {
              this.unget();
              this.state = S_ATTRIB_NAME;
            } else {
              this.fail("disallowed character in attribute name.");
              this.state = S_ATTRIB;
            }
        }
      }
      sAttribValue() {
        const c = this.getCodeNorm();
        if (isQuote(c)) {
          this.q = c;
          this.state = S_ATTRIB_VALUE_QUOTED;
        } else if (!isS(c)) {
          this.fail("unquoted attribute value.");
          this.state = S_ATTRIB_VALUE_UNQUOTED;
          this.unget();
        }
      }
      sAttribValueQuoted() {
        const { q, chunk } = this;
        let { i: start } = this;
        while (true) {
          switch (this.getCode()) {
            case q:
              this.pushAttrib(this.name, this.text + chunk.slice(start, this.prevI));
              this.name = this.text = "";
              this.q = null;
              this.state = S_ATTRIB_VALUE_CLOSED;
              return;
            case AMP:
              this.text += chunk.slice(start, this.prevI);
              this.state = S_ENTITY;
              this.entityReturnState = S_ATTRIB_VALUE_QUOTED;
              return;
            case NL:
            case NL_LIKE:
            case TAB:
              this.text += `${chunk.slice(start, this.prevI)} `;
              start = this.i;
              break;
            case LESS:
              this.text += chunk.slice(start, this.prevI);
              this.fail("disallowed character.");
              return;
            case EOC:
              this.text += chunk.slice(start);
              return;
            default:
          }
        }
      }
      sAttribValueClosed() {
        const c = this.getCodeNorm();
        if (isS(c)) {
          this.state = S_ATTRIB;
        } else if (c === GREATER) {
          this.openTag();
        } else if (c === FORWARD_SLASH) {
          this.state = S_OPEN_TAG_SLASH;
        } else if (isNameStartChar(c)) {
          this.fail("no whitespace between attributes.");
          this.unget();
          this.state = S_ATTRIB_NAME;
        } else {
          this.fail("disallowed character in attribute name.");
        }
      }
      sAttribValueUnquoted() {
        const c = this.captureTo(ATTRIB_VALUE_UNQUOTED_TERMINATOR);
        switch (c) {
          case AMP:
            this.state = S_ENTITY;
            this.entityReturnState = S_ATTRIB_VALUE_UNQUOTED;
            break;
          case LESS:
            this.fail("disallowed character.");
            break;
          case EOC:
            break;
          default:
            if (this.text.includes("]]>")) {
              this.fail('the string "]]>" is disallowed in char data.');
            }
            this.pushAttrib(this.name, this.text);
            this.name = this.text = "";
            if (c === GREATER) {
              this.openTag();
            } else {
              this.state = S_ATTRIB;
            }
        }
      }
      sCloseTag() {
        const c = this.captureNameChars();
        if (c === GREATER) {
          this.closeTag();
        } else if (isS(c)) {
          this.state = S_CLOSE_TAG_SAW_WHITE;
        } else if (c !== EOC) {
          this.fail("disallowed character in closing tag.");
        }
      }
      sCloseTagSawWhite() {
        switch (this.skipSpaces()) {
          case GREATER:
            this.closeTag();
            break;
          case EOC:
            break;
          default:
            this.fail("disallowed character in closing tag.");
        }
      }
      // END OF STATE ENGINE METHODS
      handleTextInRoot() {
        let { i: start, forbiddenState } = this;
        const { chunk, textHandler: handler } = this;
        scanLoop:
          while (true) {
            switch (this.getCode()) {
              case LESS: {
                this.state = S_OPEN_WAKA;
                if (handler !== void 0) {
                  const { text: text2 } = this;
                  const slice = chunk.slice(start, this.prevI);
                  if (text2.length !== 0) {
                    handler(text2 + slice);
                    this.text = "";
                  } else if (slice.length !== 0) {
                    handler(slice);
                  }
                }
                forbiddenState = FORBIDDEN_START;
                break scanLoop;
              }
              case AMP:
                this.state = S_ENTITY;
                this.entityReturnState = S_TEXT;
                if (handler !== void 0) {
                  this.text += chunk.slice(start, this.prevI);
                }
                forbiddenState = FORBIDDEN_START;
                break scanLoop;
              case CLOSE_BRACKET:
                switch (forbiddenState) {
                  case FORBIDDEN_START:
                    forbiddenState = FORBIDDEN_BRACKET;
                    break;
                  case FORBIDDEN_BRACKET:
                    forbiddenState = FORBIDDEN_BRACKET_BRACKET;
                    break;
                  case FORBIDDEN_BRACKET_BRACKET:
                    break;
                  default:
                    throw new Error("impossible state");
                }
                break;
              case GREATER:
                if (forbiddenState === FORBIDDEN_BRACKET_BRACKET) {
                  this.fail('the string "]]>" is disallowed in char data.');
                }
                forbiddenState = FORBIDDEN_START;
                break;
              case NL_LIKE:
                if (handler !== void 0) {
                  this.text += `${chunk.slice(start, this.prevI)}
`;
                }
                start = this.i;
                forbiddenState = FORBIDDEN_START;
                break;
              case EOC:
                if (handler !== void 0) {
                  this.text += chunk.slice(start);
                }
                break scanLoop;
              default:
                forbiddenState = FORBIDDEN_START;
            }
          }
        this.forbiddenState = forbiddenState;
      }
      handleTextOutsideRoot() {
        let { i: start } = this;
        const { chunk, textHandler: handler } = this;
        let nonSpace = false;
        outRootLoop:
          while (true) {
            const code = this.getCode();
            switch (code) {
              case LESS: {
                this.state = S_OPEN_WAKA;
                if (handler !== void 0) {
                  const { text: text2 } = this;
                  const slice = chunk.slice(start, this.prevI);
                  if (text2.length !== 0) {
                    handler(text2 + slice);
                    this.text = "";
                  } else if (slice.length !== 0) {
                    handler(slice);
                  }
                }
                break outRootLoop;
              }
              case AMP:
                this.state = S_ENTITY;
                this.entityReturnState = S_TEXT;
                if (handler !== void 0) {
                  this.text += chunk.slice(start, this.prevI);
                }
                nonSpace = true;
                break outRootLoop;
              case NL_LIKE:
                if (handler !== void 0) {
                  this.text += `${chunk.slice(start, this.prevI)}
`;
                }
                start = this.i;
                break;
              case EOC:
                if (handler !== void 0) {
                  this.text += chunk.slice(start);
                }
                break outRootLoop;
              default:
                if (!isS(code)) {
                  nonSpace = true;
                }
            }
          }
        if (!nonSpace) {
          return;
        }
        if (!this.sawRoot && !this.reportedTextBeforeRoot) {
          this.fail("text data outside of root node.");
          this.reportedTextBeforeRoot = true;
        }
        if (this.closedRoot && !this.reportedTextAfterRoot) {
          this.fail("text data outside of root node.");
          this.reportedTextAfterRoot = true;
        }
      }
      pushAttribNS(name, value) {
        var _a;
        const { prefix, local } = this.qname(name);
        const attr = { name, prefix, local, value };
        this.attribList.push(attr);
        (_a = this.attributeHandler) === null || _a === void 0 ? void 0 : _a.call(this, attr);
        if (prefix === "xmlns") {
          const trimmed = value.trim();
          if (this.currentXMLVersion === "1.0" && trimmed === "") {
            this.fail("invalid attempt to undefine prefix in XML 1.0");
          }
          this.topNS[local] = trimmed;
          nsPairCheck(this, local, trimmed);
        } else if (name === "xmlns") {
          const trimmed = value.trim();
          this.topNS[""] = trimmed;
          nsPairCheck(this, "", trimmed);
        }
      }
      pushAttribPlain(name, value) {
        var _a;
        const attr = { name, value };
        this.attribList.push(attr);
        (_a = this.attributeHandler) === null || _a === void 0 ? void 0 : _a.call(this, attr);
      }
      /**
       * End parsing. This performs final well-formedness checks and resets the
       * parser to a clean state.
       *
       * @returns this
       */
      end() {
        var _a, _b;
        if (!this.sawRoot) {
          this.fail("document must contain a root element.");
        }
        const { tags } = this;
        while (tags.length > 0) {
          const tag = tags.pop();
          this.fail(`unclosed tag: ${tag.name}`);
        }
        if (this.state !== S_BEGIN && this.state !== S_TEXT) {
          this.fail("unexpected end.");
        }
        const { text: text2 } = this;
        if (text2.length !== 0) {
          (_a = this.textHandler) === null || _a === void 0 ? void 0 : _a.call(this, text2);
          this.text = "";
        }
        this._closed = true;
        (_b = this.endHandler) === null || _b === void 0 ? void 0 : _b.call(this);
        this._init();
        return this;
      }
      /**
       * Resolve a namespace prefix.
       *
       * @param prefix The prefix to resolve.
       *
       * @returns The namespace URI or ``undefined`` if the prefix is not defined.
       */
      resolve(prefix) {
        var _a, _b;
        let uri = this.topNS[prefix];
        if (uri !== void 0) {
          return uri;
        }
        const { tags } = this;
        for (let index = tags.length - 1; index >= 0; index--) {
          uri = tags[index].ns[prefix];
          if (uri !== void 0) {
            return uri;
          }
        }
        uri = this.ns[prefix];
        if (uri !== void 0) {
          return uri;
        }
        return (_b = (_a = this.opt).resolvePrefix) === null || _b === void 0 ? void 0 : _b.call(_a, prefix);
      }
      /**
       * Parse a qname into its prefix and local name parts.
       *
       * @param name The name to parse
       *
       * @returns
       */
      qname(name) {
        const colon = name.indexOf(":");
        if (colon === -1) {
          return { prefix: "", local: name };
        }
        const local = name.slice(colon + 1);
        const prefix = name.slice(0, colon);
        if (prefix === "" || local === "" || local.includes(":")) {
          this.fail(`malformed name: ${name}.`);
        }
        return { prefix, local };
      }
      processAttribsNS() {
        var _a;
        const { attribList } = this;
        const tag = this.tag;
        {
          const { prefix, local } = this.qname(tag.name);
          tag.prefix = prefix;
          tag.local = local;
          const uri = tag.uri = (_a = this.resolve(prefix)) !== null && _a !== void 0 ? _a : "";
          if (prefix !== "") {
            if (prefix === "xmlns") {
              this.fail('tags may not have "xmlns" as prefix.');
            }
            if (uri === "") {
              this.fail(`unbound namespace prefix: ${JSON.stringify(prefix)}.`);
              tag.uri = prefix;
            }
          }
        }
        if (attribList.length === 0) {
          return;
        }
        const { attributes } = tag;
        const seen = /* @__PURE__ */ new Set();
        for (const attr of attribList) {
          const { name, prefix, local } = attr;
          let uri;
          let eqname;
          if (prefix === "") {
            uri = name === "xmlns" ? XMLNS_NAMESPACE : "";
            eqname = name;
          } else {
            uri = this.resolve(prefix);
            if (uri === void 0) {
              this.fail(`unbound namespace prefix: ${JSON.stringify(prefix)}.`);
              uri = prefix;
            }
            eqname = `{${uri}}${local}`;
          }
          if (seen.has(eqname)) {
            this.fail(`duplicate attribute: ${eqname}.`);
          }
          seen.add(eqname);
          attr.uri = uri;
          attributes[name] = attr;
        }
        this.attribList = [];
      }
      processAttribsPlain() {
        const { attribList } = this;
        const attributes = this.tag.attributes;
        for (const { name, value } of attribList) {
          if (attributes[name] !== void 0) {
            this.fail(`duplicate attribute: ${name}.`);
          }
          attributes[name] = value;
        }
        this.attribList = [];
      }
      /**
       * Handle a complete open tag. This parser code calls this once it has seen
       * the whole tag. This method checks for well-formeness and then emits
       * ``onopentag``.
       */
      openTag() {
        var _a;
        this.processAttribs();
        const { tags } = this;
        const tag = this.tag;
        tag.isSelfClosing = false;
        (_a = this.openTagHandler) === null || _a === void 0 ? void 0 : _a.call(this, tag);
        tags.push(tag);
        this.state = S_TEXT;
        this.name = "";
      }
      /**
       * Handle a complete self-closing tag. This parser code calls this once it has
       * seen the whole tag. This method checks for well-formeness and then emits
       * ``onopentag`` and ``onclosetag``.
       */
      openSelfClosingTag() {
        var _a, _b, _c;
        this.processAttribs();
        const { tags } = this;
        const tag = this.tag;
        tag.isSelfClosing = true;
        (_a = this.openTagHandler) === null || _a === void 0 ? void 0 : _a.call(this, tag);
        (_b = this.closeTagHandler) === null || _b === void 0 ? void 0 : _b.call(this, tag);
        const top = this.tag = (_c = tags[tags.length - 1]) !== null && _c !== void 0 ? _c : null;
        if (top === null) {
          this.closedRoot = true;
        }
        this.state = S_TEXT;
        this.name = "";
      }
      /**
       * Handle a complete close tag. This parser code calls this once it has seen
       * the whole tag. This method checks for well-formeness and then emits
       * ``onclosetag``.
       */
      closeTag() {
        const { tags, name } = this;
        this.state = S_TEXT;
        this.name = "";
        if (name === "") {
          this.fail("weird empty close tag.");
          this.text += "</>";
          return;
        }
        const handler = this.closeTagHandler;
        let l = tags.length;
        while (l-- > 0) {
          const tag = this.tag = tags.pop();
          this.topNS = tag.ns;
          handler === null || handler === void 0 ? void 0 : handler(tag);
          if (tag.name === name) {
            break;
          }
          this.fail("unexpected close tag.");
        }
        if (l === 0) {
          this.closedRoot = true;
        } else if (l < 0) {
          this.fail(`unmatched closing tag: ${name}.`);
          this.text += `</${name}>`;
        }
      }
      /**
       * Resolves an entity. Makes any necessary well-formedness checks.
       *
       * @param entity The entity to resolve.
       *
       * @returns The parsed entity.
       */
      parseEntity(entity) {
        if (entity[0] !== "#") {
          const defined = this.ENTITIES[entity];
          if (defined !== void 0) {
            return defined;
          }
          this.fail(this.isName(entity) ? "undefined entity." : "disallowed character in entity name.");
          return `&${entity};`;
        }
        let num = NaN;
        if (entity[1] === "x" && /^#x[0-9a-f]+$/i.test(entity)) {
          num = parseInt(entity.slice(2), 16);
        } else if (/^#[0-9]+$/.test(entity)) {
          num = parseInt(entity.slice(1), 10);
        }
        if (!this.isChar(num)) {
          this.fail("malformed character entity.");
          return `&${entity};`;
        }
        return String.fromCodePoint(num);
      }
    };
    exports2.SaxesParser = SaxesParser2;
  }
});

// src/domain/settings.ts
var SETTINGS_MAX_BYTES = 1024 * 1024;
var MAX_ITEMS = 200;
var record = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var text = (v, max = 2048) => typeof v === "string" && v.length > 0 && v.length <= max && !/[\x00-\x1f]/.test(v);
var identity = (v) => typeof v === "string" && /^[0-9a-f]{48}$/.test(v);
var product = (v) => text(v, 64) && /^[a-z][a-z0-9-]*$/.test(v);
var version = (v) => v === "unknown" || record(v) && ["major", "minor", "patch"].every((k) => typeof v[k] === "number" && Number.isInteger(v[k]) && Number(v[k]) >= 0 && Number(v[k]) <= 9999) && (v.channel === "stable" || v.channel === "eap");
var array = (v) => Array.isArray(v) && v.length <= MAX_ITEMS;
var bad = (code, message) => ({ ok: false, error: { code, message } });
function defaultSettings() {
  return { schemaVersion: 1, manualSources: [], manualInstallations: [], disabledSourceIds: [], preferencesByProduct: /* @__PURE__ */ Object.create(null), hideMissing: true };
}
function decodeSettings(v) {
  if (!record(v)) return bad("SETTINGS_SCHEMA_UNDETERMINED", "Settings schema cannot be established; read-only.");
  if (typeof v.schemaVersion !== "number" || !Number.isSafeInteger(v.schemaVersion) || v.schemaVersion < 1) return bad("SETTINGS_SCHEMA_UNDETERMINED", "Invalid settings schema; read-only.");
  if (v.schemaVersion !== 1) return bad("SETTINGS_VERSION_UNSUPPORTED", "Unsupported settings version; read-only.");
  if (!array(v.manualSources) || !array(v.manualInstallations) || !array(v.disabledSourceIds) || !record(v.preferencesByProduct) || typeof v.hideMissing !== "boolean") return bad("SETTINGS_CORRUPT", "Invalid settings structure.");
  const manualSources = [];
  const ids = /* @__PURE__ */ new Set();
  for (const s of v.manualSources) {
    if (!record(s) || !text(s.id) || !product(s.productId) || !version(s.version) || !text(s.xmlPath, 1024) || s.origin !== "manual" || typeof s.enabled !== "boolean" || s.preferredInstallationId !== void 0 && !text(s.preferredInstallationId) || ids.has(s.id)) return bad("SETTINGS_CORRUPT", "Invalid manual source.");
    ids.add(s.id);
    manualSources.push({ id: s.id, productId: s.productId, version: s.version === "unknown" ? "unknown" : { major: s.version.major, minor: s.version.minor, patch: s.version.patch, channel: s.version.channel }, xmlPath: s.xmlPath, origin: "manual", enabled: s.enabled, ...s.preferredInstallationId === void 0 ? {} : { preferredInstallationId: s.preferredInstallationId } });
  }
  const manualInstallations = [];
  const installations = /* @__PURE__ */ new Set();
  for (const i of v.manualInstallations) {
    if (!record(i) || !product(i.productId) || !text(i.installRoot, 1024) || !text(i.launcherPath, 1024) || i.rootIdentity !== void 0 && !identity(i.rootIdentity) || i.launcherIdentity !== void 0 && !identity(i.launcherIdentity) || i.rootIdentity === void 0 !== (i.launcherIdentity === void 0)) return bad("SETTINGS_CORRUPT", "Invalid manual installation.");
    const key2 = i.productId + ":" + i.installRoot;
    if (installations.has(key2)) return bad("SETTINGS_CORRUPT", "Duplicate manual installation.");
    installations.add(key2);
    manualInstallations.push({ productId: i.productId, installRoot: i.installRoot, launcherPath: i.launcherPath, ...i.rootIdentity === void 0 ? {} : { rootIdentity: i.rootIdentity, launcherIdentity: i.launcherIdentity } });
  }
  if (!v.disabledSourceIds.every((x) => text(x))) return bad("SETTINGS_CORRUPT", "Invalid disabled sources.");
  const disabledSourceIds = [...new Set(v.disabledSourceIds)];
  const preferencesByProduct = /* @__PURE__ */ Object.create(null);
  const pairs = Object.entries(v.preferencesByProduct);
  if (pairs.length > MAX_ITEMS) return bad("SETTINGS_CORRUPT", "Too many preferences.");
  for (const [k, val] of pairs) {
    if (!product(k) || !text(val)) return bad("SETTINGS_CORRUPT", "Invalid product preference.");
    preferencesByProduct[k] = val;
  }
  return { ok: true, value: { schemaVersion: 1, manualSources, manualInstallations, disabledSourceIds, preferencesByProduct, hideMissing: v.hideMissing } };
}
function decodeSettingsText(content) {
  if (new TextEncoder().encode(content).length > SETTINGS_MAX_BYTES) return bad("SETTINGS_TOO_LARGE", "Settings exceed the size limit.");
  try {
    return decodeSettings(JSON.parse(content.replace(/^\uFEFF/, "")));
  } catch {
    return bad("SETTINGS_SCHEMA_UNDETERMINED", "Settings schema cannot be established; read-only.");
  }
}

// src/application/discovery-ports.ts
var DISCOVERY_LIMITS = Object.freeze({
  xmlBytes: 8 * 1024 * 1024,
  metadataBytes: 2 * 1024 * 1024,
  entries: 1e4,
  xmlDepth: 64,
  xmlText: 64 * 1024,
  candidates: 200,
  concurrency: 4
});
function failure(code, message) {
  return { ok: false, error: { code, message } };
}
function diagnostic(code, message, count) {
  return { code, severity: "warning", sanitizedMessage: message, ...count === void 0 ? {} : { count } };
}
async function mapBounded(items, signal, fn, onResult) {
  const results = [];
  let next = 0;
  async function worker() {
    while (!signal.aborted && next < items.length) {
      const index = next++;
      const item = items[index];
      const result = await fn(item);
      if (signal.aborted) return;
      results[index] = result;
      onResult?.(result);
    }
  }
  const settled = await Promise.allSettled(Array.from({ length: Math.min(DISCOVERY_LIMITS.concurrency, items.length) }, () => worker()));
  const rejected = settled.find((item) => item.status === "rejected");
  if (rejected?.status === "rejected") throw rejected.reason;
  return results.filter(() => true);
}

// src/providers/jetbrains/products.ts
var product2 = (id, displayName, codes, prefixes, launcher, installNames, toolboxNames, configFamily = "JetBrains") => ({ id, displayName, codes, configDirectoryPrefixes: prefixes, launcherRelativePaths: [`bin/${launcher}64.exe`], installNames, toolboxNames, configFamily });
var PRODUCTS = [
  product2("idea", "IntelliJ IDEA", ["IU", "IC"], ["IntelliJIdea", "IdeaIC"], "idea", ["IntelliJ IDEA", "IntelliJIdea"], ["IDEA-U", "IDEA-C", "IDEA", "intellij-idea-ultimate", "intellij-idea-community"]),
  product2("pycharm", "PyCharm", ["PY", "PC"], ["PyCharm", "PyCharmCE"], "pycharm", ["PyCharm"], ["PyCharm-P", "PyCharm-C", "PY-U", "PY-C", "PyCharm", "pycharm-professional", "pycharm-community"]),
  product2("clion", "CLion", ["CL"], ["CLion"], "clion", ["CLion"], ["CLion", "CL"]),
  product2("goland", "GoLand", ["GO"], ["GoLand"], "goland", ["GoLand"], ["GoLand", "GO"]),
  product2("webstorm", "WebStorm", ["WS"], ["WebStorm"], "webstorm", ["WebStorm"], ["WebStorm", "WS"]),
  product2("phpstorm", "PhpStorm", ["PS"], ["PhpStorm"], "phpstorm", ["PhpStorm"], ["PhpStorm", "PS"]),
  product2("rider", "Rider", ["RD"], ["Rider"], "rider", ["JetBrains Rider", "Rider"], ["Rider", "RD"]),
  product2("datagrip", "DataGrip", ["DB"], ["DataGrip"], "datagrip", ["DataGrip"], ["DataGrip", "DB"]),
  product2("rubymine", "RubyMine", ["RM"], ["RubyMine"], "rubymine", ["RubyMine"], ["RubyMine", "RM"]),
  product2("android-studio", "Android Studio", ["AI"], ["AndroidStudio"], "studio", ["Android Studio", "AndroidStudio"], ["AndroidStudio"], "Google")
];
function productById(id) {
  return PRODUCTS.find((p) => p.id === id);
}
function productByCode(code) {
  return typeof code === "string" ? PRODUCTS.find((p) => p.codes.includes(code)) : void 0;
}
function parseVersion(value, suffix = "") {
  if (typeof value !== "string" || typeof suffix !== "string") return "unknown";
  const match = /^(\d{1,4})\.(\d{1,4})(?:\.(\d{1,4}))?(?:\s*[- ]?\s*(EAP|Preview|Canary|Beta|RC)(?:\s*\d+)?)?$/i.exec(value.trim());
  if (!match || suffix.trim() && !/^(EAP|Preview|Canary|Beta|RC)(?:\s*\d+)?$/i.test(suffix.trim())) return "unknown";
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3] ?? 0), channel: match[4] || suffix.trim() ? "eap" : "stable" };
}
function configProduct(name, family) {
  for (const p of PRODUCTS) {
    if (p.configFamily !== family) continue;
    for (const prefix of [...p.configDirectoryPrefixes].sort((a, b) => b.length - a.length)) {
      if (!name.toLowerCase().startsWith(prefix.toLowerCase())) continue;
      let tail = name.slice(prefix.length);
      const preview2 = /^Preview/i.test(tail);
      if (preview2) tail = tail.slice(7);
      if (!/^\d+\.\d+/.test(tail)) continue;
      return { product: p, version: parseVersion(tail, preview2 ? "Preview" : "") };
    }
  }
  return void 0;
}
function installProduct(name) {
  const normalized = name.toLowerCase();
  return PRODUCTS.find((p) => p.installNames.some((n) => {
    const prefix = n.toLowerCase();
    return normalized === prefix || normalized.startsWith(prefix + " ") || normalized.startsWith(prefix + "-") || /^\d/.test(normalized.slice(prefix.length)) && normalized.startsWith(prefix);
  }));
}
function toolboxProduct(name) {
  return PRODUCTS.find((p) => p.toolboxNames.some((n) => n.toLowerCase() === name.toLowerCase())) ?? installProduct(name);
}

// src/platform/windows/local-access.ts
var import_node_child_process = require("node:child_process");
var import_node_path = require("node:path");

// src/platform/windows/windows-query.ts
var WINDOWS_QUERY = "$ErrorActionPreference = 'Stop'\n[Console]::InputEncoding = New-Object System.Text.UTF8Encoding($false)\n[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)\nfunction Reply($value) { @{ok=$true;value=$value} }\nfunction Failed([string]$code) { @{ok=$false;error=@{code=$code;message='Local discovery operation failed.'}} }\nfunction Run($req) {\n  if($req.op -eq 'consent'){\n    # Fixed OS-owned dialog, never an arbitrary renderer-supplied message.\n    if($req.kind -eq 'reset'){\n      $message='\u6E05\u7406 IDE Hub \u672C\u5730\u8BBE\u7F6E\uFF1F\u6B64\u64CD\u4F5C\u79FB\u9664\u5DF2\u4FDD\u5B58\u6765\u6E90\u3001\u5B89\u88C5\u786E\u8BA4\u548C\u504F\u597D\uFF0C\u4E0D\u4FEE\u6539 IDE \u5386\u53F2\u6587\u4EF6\u3002'\n    } elseif($req.kind -eq 'installation'){\n      if($req.product -isnot [string] -or $req.product -notmatch '^[a-z][a-z0-9-]{0,63}$'){return (Failed 'INVALID_OPERATION')}\n      foreach($value in @($req.root,$req.launcher)){\n        if($value -isnot [string] -or $value.Length -gt 1024 -or $value -match '[\\p{Cc}\\p{Cf}]'){return (Failed 'INVALID_OPERATION')}\n      }\n      $message=\"\u4EC5\u5728\u4FE1\u4EFB\u6B64 IDE \u5B89\u88C5\u65F6\u9009\u62E9\u662F\u3002`n`n\u4EA7\u54C1\uFF1A$($req.product)`n\u76EE\u5F55\uFF1A$($req.root)`n\u542F\u52A8\u5668\uFF1A$($req.launcher)\"\n    } else {return (Failed 'INVALID_OPERATION')}\n    Add-Type -AssemblyName System.Windows.Forms\n    $answer=[System.Windows.Forms.MessageBox]::Show($message,'IDE Hub - \u7528\u6237\u786E\u8BA4',[System.Windows.Forms.MessageBoxButtons]::YesNo,[System.Windows.Forms.MessageBoxIcon]::Warning,[System.Windows.Forms.MessageBoxDefaultButton]::Button2)\n    return (Reply ($answer -eq [System.Windows.Forms.DialogResult]::Yes))\n  }\n  if ($req.op -eq 'roots') {\n    $opt=[Environment+SpecialFolderOption]::DoNotVerify\n    return (Reply @{\n      home=[Environment]::GetFolderPath([Environment+SpecialFolder]::UserProfile,$opt)\n      roaming=[Environment]::GetFolderPath([Environment+SpecialFolder]::ApplicationData,$opt)\n      local=[Environment]::GetFolderPath([Environment+SpecialFolder]::LocalApplicationData,$opt)\n      programFiles=@([Environment]::GetFolderPath([Environment+SpecialFolder]::ProgramFiles,$opt),[Environment]::GetFolderPath([Environment+SpecialFolder]::ProgramFilesX86,$opt) | Where-Object {$_} | Select-Object -Unique)\n    })\n  }\n  if ($req.op -eq 'registry') {\n    $entries=New-Object 'System.Collections.Generic.List[object]'\n    $truncated=$false; $incomplete=$false; $successfulViews=0; $failedViews=0\n    foreach ($scope in @('hklm','hkcu')) {\n      foreach ($view in @([Microsoft.Win32.RegistryView]::Registry64,[Microsoft.Win32.RegistryView]::Registry32)) {\n        $base=$null; $uninstall=$null\n        try {\n          $hive=if($scope -eq 'hklm'){[Microsoft.Win32.RegistryHive]::LocalMachine}else{[Microsoft.Win32.RegistryHive]::CurrentUser}\n          $base=[Microsoft.Win32.RegistryKey]::OpenBaseKey($hive,$view)\n          $uninstall=$base.OpenSubKey('SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall',$false)\n          if ($null -eq $uninstall) { $successfulViews++; continue }\n          $visited=0\n          foreach ($keyName in $uninstall.GetSubKeyNames()) {\n            if (++$visited -gt 5000) { $truncated=$true; break }\n            $key=$null\n            try {\n              $key=$uninstall.OpenSubKey($keyName,$false)\n              if ($null -eq $key) {continue}\n              $name=$key.GetValue('DisplayName',$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)\n              if ($name -isnot [string] -or $name -notmatch '^(IntelliJ IDEA|IntelliJIdea|PyCharm|CLion|GoLand|WebStorm|PhpStorm|JetBrains Rider|Rider|DataGrip|RubyMine|Android Studio)(\\s|-|\\d|$)') {continue}\n              $publisher=$key.GetValue('Publisher',$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)\n              if ($publisher -isnot [string] -or $publisher -notmatch '^(JetBrains|Google)(\\s|$)') {continue}\n              $location=$key.GetValue('InstallLocation',$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)\n              if ($location -isnot [string] -or $location.Length -gt 1024 -or [string]::IsNullOrWhiteSpace($location)) {continue}\n              if ($entries.Count -ge 200) {$truncated=$true;break}\n              $entries.Add(@{scope=$scope;displayName=$name;installRoot=$location})\n            } catch {$incomplete=$true} finally {if($key){$key.Dispose()}}\n          }\n          $successfulViews++\n        } catch {$incomplete=$true;$failedViews++} finally {if($uninstall){$uninstall.Dispose()};if($base){$base.Dispose()}}\n      }\n    }\n    return (Reply @{entries=$entries.ToArray();truncated=$truncated;incomplete=$incomplete;successfulViews=$successfulViews;failedViews=$failedViews})\n  }\n  if ($req.op -notin @('check','list','read','inspect','settingsRead','settingsReplace','launchCheck')) {return (Failed 'INVALID_OPERATION')}\n  $kind=if($req.op -in @('list','inspect','settingsRead','settingsReplace','launchCheck')){'directory'}elseif($req.op -eq 'read'){'file'}else{[string]$req.kind}\n  if($kind -notin @('file','directory')){return (Failed 'INVALID_OPERATION')}\n  $opened=$null; $meta=$null; $exe=$null; $project=$null\n  try {\n    Add-Type -TypeDefinition $env:IDEHUB_NATIVE_SOURCE\n    $opened=[IdeHubNativePath]::Open([string]$req.path,($kind -eq 'directory'),($req.op -in @('read','list')))\n    if($req.op -eq 'check'){\n      return (Reply @{availability='exists';path=[string]$req.path;kind=$kind;identity=$opened.Identity;ancestors=$opened.Ancestors;volumeDevice=$opened.Device})\n    }\n    if($req.op -eq 'list'){\n      $listing=$opened.List([int]$req.limit)\n      return (Reply @{names=$listing.names;truncated=$listing.truncated})\n    }\n    if($req.op -eq 'read'){return (Reply ($opened.Read([int]$req.limit)))}\n    if($req.op -eq 'settingsRead'){return (Reply @{content=$opened.ReadSettings();rootIdentity=$opened.Identity;volumeDevice=$opened.Device})}\n    if($req.op -eq 'settingsReplace'){\n      if($opened.Identity -cne [string]$req.rootIdentity -or $opened.Device -ine [string]$req.volumeDevice){return (Failed 'SETTINGS_CONFLICT')}\n      if($req.expectedExists -isnot [bool] -or $req.expected -isnot [string] -or $req.content -isnot [string]){return (Failed 'INVALID_OPERATION')}\n      $opened.ReplaceSettings($req.expectedExists,[string]$req.expected,[string]$req.content)\n      return (Reply $true)\n    }\n    # Both metadata and launcher are opened relative to the same held installation root.\n    if ([string]$req.launcher -notmatch '^bin\\\\(?:idea|pycharm|clion|goland|webstorm|phpstorm|rider|datagrip|rubymine|studio)64\\.exe$'){return (Failed 'INSTALL_LAUNCHER_INVALID')}\n    $meta=$opened.Child('product-info.json',$false,$true)\n    $exe=$opened.Child([string]$req.launcher,$false,$false)\n    $data=$meta.Read([int]$req.limit)\n    if($req.op -eq 'launchCheck'){\n      $project=[IdeHubNativePath]::Open([string]$req.project,$true,$false)\n      $opened.VerifyFixedNtfs([string]$req.path);$project.VerifyFixedNtfs([string]$req.project);$meta.Recheck();$exe.Recheck()\n      return (Reply @{metadata=$data;rootIdentity=$opened.Identity;launcherIdentity=$exe.Identity;projectIdentity=$project.Identity;ancestors=$opened.Ancestors;volumeDevice=$opened.Device})\n    }\n    return (Reply @{metadata=$data;rootIdentity=$opened.Identity;ancestors=$opened.Ancestors;launcherIdentity=$exe.Identity;volumeDevice=$opened.Device})\n  } catch {\n    $e=$_.Exception\n    while($e.InnerException){$e=$e.InnerException}\n    $code=if($e -is [IdeHubPathException]){$e.Code}else{'WINDOWS_IO_UNAVAILABLE'}\n    if($req.op -eq 'check'){\n      $availability=if($code -eq 'PATH_MISSING'){'missing'}else{'unknown'}\n      return (Reply @{availability=$availability;reason=$code})\n    }\n    return (Failed $code)\n  } finally {\n    if($project){$project.Dispose()};if($exe){$exe.Dispose()};if($meta){$meta.Dispose()};if($opened){$opened.Dispose()}\n  }\n}\ntry {\n  $req=[Console]::In.ReadLine() | ConvertFrom-Json\n  $result=Run $req\n} catch { $result=Failed 'WINDOWS_IO_UNAVAILABLE' }\nif($null -ne $result){[Console]::Out.WriteLine(($result | ConvertTo-Json -Compress -Depth 6))}\n";

// src/platform/windows/native-path.ts
var WINDOWS_NATIVE_SOURCE = `using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using Microsoft.Win32.SafeHandles;

// Read-only, handle-relative access. No input is used as code.
public sealed class IdeHubPathException : Exception {
    public readonly string Code;
    public IdeHubPathException(string code) : base(code) { Code = code; }
}
public sealed class IdeHubNativePath : IDisposable {
    const uint ReadAttributes = 0x80, ReadData = 1, Traverse = 0x20, Sync = 0x100000;
    const uint ShareRead = 1, OpenExisting = 3, BackupSemantics = 0x02000000, OpenReparse = 0x00200000;
    const uint ObjCaseInsensitive = 0x40, ObjDontReparse = 0x1000, FileOpen = 1, SynchronousNonAlert = 0x20;
    const int AttrDirectory = 0x10, AttrReparse = 0x400;
    [StructLayout(LayoutKind.Sequential)]
    struct UnicodeString { public ushort Length, MaximumLength; public IntPtr Buffer; }
    [StructLayout(LayoutKind.Sequential)]
    struct ObjectAttributes { public int Length; public IntPtr RootDirectory, ObjectName; public uint Attributes; public IntPtr SecurityDescriptor, SecurityQualityOfService; }
    [StructLayout(LayoutKind.Sequential)]
    struct IoStatus { public IntPtr Status, Information; }
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern uint QueryDosDevice(string name, StringBuilder target, int max);
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode)]
    static extern uint GetDriveType(string root);
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    static extern bool GetVolumeInformationByHandleW(SafeFileHandle handle,IntPtr volumeName,uint volumeNameSize,out uint serial,out uint maxComponent,out uint flags,StringBuilder fsName,uint fsNameSize);
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern SafeFileHandle CreateFile(string path, uint access, uint share, IntPtr security, uint disposition, uint flags, IntPtr template);
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern uint GetFinalPathNameByHandle(SafeFileHandle h, StringBuilder value, uint size, uint flags);
    [DllImport("kernel32.dll", SetLastError=true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    static extern bool GetFileInformationByHandleEx(SafeFileHandle h, int infoClass, byte[] buffer, uint size);
    [DllImport("ntdll.dll")]
    static extern int NtCreateFile(out IntPtr handle, uint access, ref ObjectAttributes attributes, out IoStatus io, IntPtr allocationSize, uint fileAttributes, uint share, uint disposition, uint options, IntPtr ea, uint eaLength);
    [DllImport("ntdll.dll")]
    static extern uint RtlNtStatusToDosError(int status);
    [DllImport("kernel32.dll", SetLastError=true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    static extern bool SetFileInformationByHandle(SafeFileHandle h,int cls,IntPtr buffer,uint size);

    readonly List<SafeFileHandle> held = new List<SafeFileHandle>();
    readonly List<string> identities = new List<string>();
    SafeFileHandle final;
    string device;
    bool disposed;
    public string Identity { get { return identities[identities.Count-1]; } }
    public string[] Ancestors { get { return identities.GetRange(0,identities.Count-1).ToArray(); } }
    public string Device { get { return device; } }
    static IdeHubPathException Error(string code) { return new IdeHubPathException(code); }
    static string DriveDevice(string drive) {
        uint type=GetDriveType(drive+"\\\\");
        if(type!=2 && type!=3) throw Error("NON_LOCAL_VOLUME");
        var target=new StringBuilder(32768);
        if(QueryDosDevice(drive,target,target.Capacity)==0) throw Error("UNVERIFIED_VOLUME_DEVICE");
        string value=target.ToString().Split('\\0')[0];
        if(!System.Text.RegularExpressions.Regex.IsMatch(value,@"^\\\\Device\\\\HarddiskVolume[0-9]+$",System.Text.RegularExpressions.RegexOptions.IgnoreCase)) throw Error("UNVERIFIED_VOLUME_DEVICE");
        return value;
    }
    static void Segment(string name) {
        if(String.IsNullOrEmpty(name)||name=="."||name==".."||name.Length>255||name.EndsWith(".")||name.EndsWith(" ")||
          name.IndexOfAny(new char[]{'\\\\','/',':','*','?','"','<','>','|'})>=0 ||
          System.Text.RegularExpressions.Regex.IsMatch(name,@"[\\x00-\\x1f]|^(CON|PRN|AUX|NUL|COM[1-9\xB9\xB2\xB3]|LPT[1-9\xB9\xB2\xB3]|CONIN\\$|CONOUT\\$)(\\.|$)",System.Text.RegularExpressions.RegexOptions.IgnoreCase)) throw Error("UNSUPPORTED_PATH");
    }
    static byte[] Info(SafeFileHandle h,int cls,int size,string error) {
        var b=new byte[size];
        if(!GetFileInformationByHandleEx(h,cls,b,(uint)b.Length)) throw Error(error);
        return b;
    }
    static string CheckHandle(SafeFileHandle h,bool directory) {
        int attrs=BitConverter.ToInt32(Info(h,9,8,"ATTRIBUTE_UNAVAILABLE"),0);
        if((attrs&AttrReparse)!=0) throw Error("REPARSE_POINT");
        if(((attrs&AttrDirectory)!=0)!=directory) throw Error("WRONG_PATH_KIND");
        if(directory && BitConverter.ToUInt32(Info(h,23,4,"CASE_SEMANTICS_UNKNOWN"),0)!=0) throw Error("CASE_SENSITIVE_DIRECTORY");
        var id=Info(h,18,24,"FILE_ID_UNAVAILABLE");
        bool hasId=false;
        for(int i=8;i<24;i++) if(id[i]!=0) hasId=true;
        if(!hasId) throw Error("FILE_ID_UNAVAILABLE");
        return BitConverter.ToString(id).Replace("-","").ToLowerInvariant();
    }
    static SafeFileHandle OpenRelative(SafeFileHandle parent,string name,uint access,uint share=ShareRead,uint disposition=FileOpen,uint extraOptions=0) {
        Segment(name);
        IntPtr text=IntPtr.Zero, unicode=IntPtr.Zero;
        try {
            text=Marshal.StringToHGlobalUni(name);
            var str=new UnicodeString{Length=(ushort)(name.Length*2),MaximumLength=(ushort)((name.Length+1)*2),Buffer=text};
            unicode=Marshal.AllocHGlobal(Marshal.SizeOf(typeof(UnicodeString)));
            Marshal.StructureToPtr(str,unicode,false);
            var oa=new ObjectAttributes{Length=Marshal.SizeOf(typeof(ObjectAttributes)),RootDirectory=parent.DangerousGetHandle(),ObjectName=unicode,Attributes=ObjCaseInsensitive|ObjDontReparse};
            IoStatus io; IntPtr handle;
            int status=NtCreateFile(out handle,access|ReadAttributes|Sync,ref oa,out io,IntPtr.Zero,0,share,disposition,OpenReparse|SynchronousNonAlert|extraOptions,IntPtr.Zero,0);
            GC.KeepAlive(parent);
            if(status!=0) {
                uint error=RtlNtStatusToDosError(status);
                if(status==unchecked((int)0xC000050B)) throw Error("REPARSE_POINT");
                if(error==2||error==3) throw Error("PATH_MISSING");
                if(error==32||error==33) throw Error("PATH_BUSY");
                if(error==80||error==183) throw Error("PATH_ALREADY_EXISTS");
                throw Error("HANDLE_OPEN_FAILED");
            }
            if(handle==IntPtr.Zero||handle==new IntPtr(-1)) throw Error("HANDLE_OPEN_FAILED");
            return new SafeFileHandle(handle,true);
        } finally {if(unicode!=IntPtr.Zero) Marshal.FreeHGlobal(unicode);if(text!=IntPtr.Zero) Marshal.FreeHGlobal(text);}
    }
    void Keep(SafeFileHandle h,bool directory) {
        held.Add(h);
        if(h.IsInvalid) throw Error("HANDLE_OPEN_FAILED");
        string id=CheckHandle(h,directory);
        if(identities.Count>0 && id.Substring(0,16)!=identities[0].Substring(0,16)) throw Error("VOLUME_CHANGED");
        identities.Add(id); final=h;
    }
    public static IdeHubNativePath Open(string path,bool directory,bool data) {
        if(path==null||path.Length>1024||!System.Text.RegularExpressions.Regex.IsMatch(path,@"^[A-Za-z]:\\\\")||path.IndexOf('/')>=0) throw Error("UNSUPPORTED_PATH");
        var result=new IdeHubNativePath();
        try {
            string drive=path.Substring(0,2);
            string[] parts=path.Length==3?new string[0]:path.Substring(3).Split('\\\\');
            foreach(string part in parts) Segment(part);
            result.device=DriveDevice(drive);
            // Anchor to the actual local device root, never resolve the DOS path again.
            uint access=ReadAttributes|Traverse|Sync;
            if(parts.Length==0 && data) access|=ReadData;
            var root=CreateFile(@"\\\\?\\GLOBALROOT"+result.device+"\\\\",access,ShareRead,IntPtr.Zero,OpenExisting,BackupSemantics|OpenReparse,IntPtr.Zero);
            result.Keep(root,true);
            var actual=new StringBuilder(32768);
            uint n=GetFinalPathNameByHandle(root,actual,(uint)actual.Capacity,2); // VOLUME_NAME_NT
            if(n==0||n>=actual.Capacity||!String.Equals(actual.ToString().TrimEnd('\\\\'),result.device,StringComparison.OrdinalIgnoreCase)||!String.Equals(DriveDevice(drive),result.device,StringComparison.OrdinalIgnoreCase)) throw Error("VOLUME_CHANGED");
            if(parts.Length==0&&!directory) throw Error("WRONG_PATH_KIND");
            for(int i=0;i<parts.Length;i++){
                bool last=i==parts.Length-1, isDir=!last||directory;
                uint childAccess=isDir?Traverse:ReadData; // Read access participates in the share lock even for check-only files.
                if(last&&data) childAccess|=ReadData;
                result.Keep(OpenRelative(result.final,parts[i],childAccess),isDir);
            }
            return result;
        } catch { result.Dispose(); throw; }
    }
    // Child operations use the retained installation root, not a rebuilt path.
    public IdeHubNativePath Child(string relative,bool directory,bool data) {
        if(disposed) throw Error("HANDLE_CLOSED");
        var result=new IdeHubNativePath(); result.device=device;
        result.identities.AddRange(identities);
        SafeFileHandle parent=final;
        try {
            string[] parts=relative.Split('\\\\');
            for(int i=0;i<parts.Length;i++){
                bool last=i==parts.Length-1,isDir=!last||directory;
                uint access=isDir?Traverse:ReadData;
                if(last&&data) access|=ReadData;
                result.Keep(OpenRelative(parent,parts[i],access),isDir);
                parent=result.final;
            }
            return result;
        } catch {result.Dispose();throw;}
    }
    public string Read(int limit) {
        if(limit<1||limit>8388608) throw Error("INVALID_LIMIT");
        // Read directly from the checked handle; share mode excludes data writers/deletion.
        var before=Info(final,0,40,"ATTRIBUTE_UNAVAILABLE");
        long length=BitConverter.ToInt64(Info(final,1,24,"ATTRIBUTE_UNAVAILABLE"),8);
        if(length<0||length>limit) throw Error("FILE_TOO_LARGE");
        var bytes=new byte[limit+1];
        int used=0;
        // Non-owning wrapper keeps the checked handle alive for post-read inspection.
        using(var stream=new FileStream(new SafeFileHandle(final.DangerousGetHandle(),false),FileAccess.Read,4096,false)){
            while(used<bytes.Length){int n=stream.Read(bytes,used,bytes.Length-used);if(n==0)break;used+=n;}
        }
        GC.KeepAlive(final);
        if(used>limit)throw Error("FILE_TOO_LARGE");
        var after=Info(final,0,40,"ATTRIBUTE_UNAVAILABLE");
        long end=BitConverter.ToInt64(Info(final,1,24,"ATTRIBUTE_UNAVAILABLE"),8);
        if(used!=length||end!=length||BitConverter.ToInt64(before,16)!=BitConverter.ToInt64(after,16)||BitConverter.ToInt64(before,24)!=BitConverter.ToInt64(after,24)) throw Error("FILE_CHANGED");
        return Convert.ToBase64String(bytes,0,used);
    }
    public sealed class Listing {public string[] names; public bool truncated;}
    public Listing List(int limit) {
        if(limit<1||limit>200)throw Error("INVALID_LIMIT");
        var names=new List<string>();
        byte[] buffer=new byte[65536];
        int infoClass=11, visited=0; bool skipped=false;
        while(true){
            Array.Clear(buffer,0,buffer.Length);
            if(!GetFileInformationByHandleEx(final,infoClass,buffer,(uint)buffer.Length)){
                if(Marshal.GetLastWin32Error()==18) return new Listing{names=names.ToArray(),truncated=skipped};
                throw Error("DIRECTORY_ENUM_FAILED");
            }
            infoClass=10;
            int offset=0;
            while(true){
                if(offset<0||offset>buffer.Length-104)throw Error("DIRECTORY_RESPONSE_INVALID");
                int next=BitConverter.ToInt32(buffer,offset),attrs=BitConverter.ToInt32(buffer,offset+56),length=BitConverter.ToInt32(buffer,offset+60);
                if(length<=0||(length&1)!=0||length>buffer.Length-offset-104||(next!=0&&(next<104+length||next>buffer.Length-offset-104||(next&7)!=0)))throw Error("DIRECTORY_RESPONSE_INVALID");
                string name=Encoding.Unicode.GetString(buffer,offset+104,length);
                if(name!="."&&name!=".."){
                    if(++visited>5000||names.Count>=limit)return new Listing{names=names.ToArray(),truncated=true};
                    if((attrs&AttrDirectory)!=0){
                        // Do not return reparse-point names for traversal.
                        if((attrs&AttrReparse)==0) names.Add(name);
                        else skipped=true;
                    }
                }
                if(next==0)break;
                offset+=next;
            }
        }
    }
    // These fixed-name operations are used only by the plugin's own SettingsFile port.
    const string SettingsName="ide-hub-settings-v1.json", SettingsLock="ide-hub-settings.lock";
    const int SettingsLimit=1048576;
    const uint DeleteAccess=0x10000, WriteData=2, FileCreate=2, NonDirectory=0x40, DeleteOnClose=0x1000;
    // Launch support is intentionally narrower than discovery.
    public void VerifyFixedNtfs(string path) {
        if(disposed||held.Count==0||path==null||path.Length<3)throw Error("UNSUPPORTED_LAUNCH_VOLUME");
        string drive=path.Substring(0,2);
        if(GetDriveType(drive+"\\\\")!=3||!String.Equals(DriveDevice(drive),device,StringComparison.OrdinalIgnoreCase))throw Error("UNSUPPORTED_LAUNCH_VOLUME");
        var fs=new StringBuilder(64);uint serial,maxComponent,flags;
        if(!GetVolumeInformationByHandleW(held[0],IntPtr.Zero,0,out serial,out maxComponent,out flags,fs,(uint)fs.Capacity)||!String.Equals(fs.ToString(),"NTFS",StringComparison.OrdinalIgnoreCase))throw Error("UNSUPPORTED_LAUNCH_VOLUME");
        Recheck();
    }
    public void Recheck() {
        if(disposed)throw Error("HANDLE_CLOSED");
        int start=identities.Count-held.Count;
        for(int i=0;i<held.Count;i++){
            int attrs=BitConverter.ToInt32(Info(held[i],9,8,"ATTRIBUTE_UNAVAILABLE"),0);
            if(CheckHandle(held[i],(attrs&AttrDirectory)!=0)!=identities[start+i])throw Error("OBJECT_CHANGED");
        }
    }
    public string ReadSettings() {
        if(disposed)throw Error("HANDLE_CLOSED");
        try{using(var file=Child(SettingsName,false,true)){return file.Read(SettingsLimit);}}
        catch(IdeHubPathException e){if(e.Code=="PATH_MISSING")return null;throw;}
    }
    static void MarkDelete(SafeFileHandle file) {
        IntPtr b=Marshal.AllocHGlobal(1);
        try{Marshal.WriteByte(b,1);if(!SetFileInformationByHandle(file,4,b,1))throw Error("SETTINGS_TEMP_CLEANUP_FAILED");}
        finally{Marshal.FreeHGlobal(b);}
    }
    void RenameSettings(SafeFileHandle file,bool replace) {
        byte[] name=Encoding.Unicode.GetBytes(SettingsName);
        int rootOffset=IntPtr.Size==8?8:4, lenOffset=rootOffset+IntPtr.Size, nameOffset=lenOffset+4;
        int size=Math.Max(nameOffset+name.Length,IntPtr.Size==8?24:16);
        IntPtr b=Marshal.AllocHGlobal(size);
        try{
            for(int i=0;i<size;i++)Marshal.WriteByte(b,i,0);
            Marshal.WriteByte(b,replace?(byte)1:(byte)0);
            Marshal.WriteIntPtr(b,rootOffset,final.DangerousGetHandle());
            Marshal.WriteInt32(b,lenOffset,name.Length);
            Marshal.Copy(name,0,IntPtr.Add(b,nameOffset),name.Length);
            if(!SetFileInformationByHandle(file,3,b,(uint)size))throw Error("SETTINGS_RENAME_FAILED");
            GC.KeepAlive(final);
        }finally{Marshal.FreeHGlobal(b);}
    }
    public void ReplaceSettings(bool expectedExists,string expected,string content) {
        if(disposed)throw Error("HANDLE_CLOSED");
        if(String.IsNullOrEmpty(content)||content.Length>1398104|| (expected==null||expected.Length>1398104||(!expectedExists&&expected.Length!=0)))throw Error("SETTINGS_TOO_LARGE");
        byte[] bytes=Convert.FromBase64String(content);
        if(bytes.Length>SettingsLimit)throw Error("SETTINGS_TOO_LARGE");
        // Create-only lock with delete-on-close coordinates all cooperating writers.
        // A pre-existing lock (including a link) never gets opened or overwritten.
        using(var gate=OpenRelative(final,SettingsLock,WriteData|DeleteAccess,0,FileCreate,NonDirectory|DeleteOnClose)){
            CheckHandle(gate,false);
            if(!String.Equals(ReadSettings(),expectedExists?expected:null,StringComparison.Ordinal))throw Error("SETTINGS_CONFLICT");
            string name="ide-hub-settings-"+Guid.NewGuid().ToString("N")+".tmp";
            using(var temp=OpenRelative(final,name,WriteData|DeleteAccess,0,FileCreate,NonDirectory)){
                bool renamed=false;
                try{
                    CheckHandle(temp,false);
                    using(var stream=new FileStream(new SafeFileHandle(temp.DangerousGetHandle(),false),FileAccess.Write,4096,false)){
                        stream.Write(bytes,0,bytes.Length);stream.Flush(true);
                    }
                    GC.KeepAlive(temp);
                    // Re-read the current fixed file under the cooperative lock.
                    // Rename is relative to the same retained directory, never follows
                    // the destination name as a file to be written.
                    if(!String.Equals(ReadSettings(),expectedExists?expected:null,StringComparison.Ordinal))throw Error("SETTINGS_CONFLICT");
                    Recheck();
                    RenameSettings(temp,expectedExists);
                    renamed=true;
                }catch{if(!renamed){try{MarkDelete(temp);}catch{Console.Error.WriteLine("SETTINGS_TEMP_CLEANUP_FAILED");}}throw;}
            }
        }
    }
    public void Dispose(){
        if(disposed)return;disposed=true;
        for(int i=held.Count-1;i>=0;i--)held[i].Dispose();
        held.Clear();
    }
}
`;

// src/platform/windows/local-access.ts
var identityValid = (value) => typeof value === "string" && /^[0-9a-f]{48}$/.test(value);
var deviceValid = (value) => typeof value === "string" && /^\\Device\\HarddiskVolume[0-9]+$/i.test(value);
var ancestorsValid = (value) => Array.isArray(value) && value.length <= 512 && value.every(identityValid);
var TIMEOUT_MS = 8e3;
var OUTPUT_LIMIT = Math.ceil((DISCOVERY_LIMITS.xmlBytes + 1) * 4 / 3) + 64 * 1024;
var COMMAND = Buffer.from(WINDOWS_QUERY, "utf16le").toString("base64");
var invalidSegment = /[<>:"|?*\x00-\x1f]|[. ]$|^(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³]|CONIN\$|CONOUT\$)(?:\.|$)/i;
function normalizeWindowsPath(value) {
  if (typeof value !== "string" || value.length > 1024 || !/^[a-z]:[\\/]/i.test(value)) return null;
  const parts = value.slice(3).split(/[\\/]+/);
  if (parts.some((p) => p && p !== "." && p !== ".." && invalidSegment.test(p))) return null;
  const path = import_node_path.win32.normalize(value);
  const root = import_node_path.win32.parse(path).root;
  return path.length === root.length ? path : path.replace(/\\+$/, "");
}
function trustedWindowsEnvironment(bin) {
  if (process.platform !== "win32") return void 0;
  const root = normalizeWindowsPath(process.env.SystemRoot ?? "");
  if (!root || root.includes(";") || bin.includes(";")) return void 0;
  const env = { SystemRoot: root, WINDIR: root, PATH: [bin, import_node_path.win32.join(root, "System32"), root].join(";"), ComSpec: import_node_path.win32.join(root, "System32", "cmd.exe") };
  const keep = /* @__PURE__ */ new Set(["USERPROFILE", "USERNAME", "USERDOMAIN", "APPDATA", "LOCALAPPDATA", "HOMEDRIVE", "HOMEPATH", "TEMP", "TMP", "PROGRAMDATA", "PROGRAMFILES", "PROGRAMFILES(X86)", "PROGRAMW6432", "COMMONPROGRAMFILES", "COMMONPROGRAMFILES(X86)", "COMMONPROGRAMW6432", "OS", "SYSTEMDRIVE", "PROCESSOR_ARCHITECTURE", "NUMBER_OF_PROCESSORS", "LANG", "LC_ALL", "LC_CTYPE", "SESSIONNAME"]);
  for (const [k, v] of Object.entries(process.env)) {
    const key2 = k.toUpperCase();
    if (keep.has(key2) && typeof v === "string" && !Object.hasOwn(env, key2)) env[key2] = v;
  }
  return env;
}
var WindowsDiscoveryIO = class {
  active = 0;
  waiting = [];
  normalizeLocalPath(value) {
    return normalizeWindowsPath(value);
  }
  request(request, signal, settled = () => {
  }) {
    if (signal.aborted) {
      settled();
      return Promise.resolve(failure("CANCELLED", "Discovery cancelled."));
    }
    if (this.waiting.length >= DISCOVERY_LIMITS.candidates) {
      settled();
      return Promise.resolve(failure("IO_QUEUE_LIMIT", "Discovery queue limit reached."));
    }
    return new Promise((resolve) => {
      const cancelQueued = () => {
        const index = this.waiting.indexOf(job);
        if (index >= 0) {
          this.waiting.splice(index, 1);
          clearTimeout(queueTimer);
          signal.removeEventListener("abort", cancelQueued);
          settled();
          resolve(failure("CANCELLED", "Operation cancelled."));
        }
      };
      const job = async () => {
        clearTimeout(queueTimer);
        signal.removeEventListener("abort", cancelQueued);
        try {
          await this.execute(request, signal, resolve);
        } catch {
          resolve(failure(request.op === "settingsReplace" ? "SETTINGS_SAVE_UNCERTAIN" : "WINDOWS_IO_UNAVAILABLE", "Windows operation failed."));
        } finally {
          settled();
        }
      };
      const queueTimer = setTimeout(() => {
        const index = this.waiting.indexOf(job);
        if (index >= 0) {
          this.waiting.splice(index, 1);
          signal.removeEventListener("abort", cancelQueued);
          settled();
          resolve(failure("IO_QUEUE_TIMEOUT", "Windows operation could not obtain a slot."));
        }
      }, TIMEOUT_MS);
      this.waiting.push(job);
      signal.addEventListener("abort", cancelQueued, { once: true });
      if (signal.aborted) cancelQueued();
      this.pump();
    });
  }
  pump() {
    while (this.active < DISCOVERY_LIMITS.concurrency && this.waiting.length) {
      const job = this.waiting.shift();
      this.active++;
      void job().finally(() => {
        this.active--;
        this.pump();
      });
    }
  }
  // The caller can receive a logical timeout before close, but this promise
  // remains pending and the physical slot is NOT released until actual close.
  execute(request, signal, notify2) {
    if (signal.aborted) {
      notify2(failure("CANCELLED", "Operation cancelled."));
      return Promise.resolve();
    }
    const system = process.env.SystemRoot, root = system ? normalizeWindowsPath(system) : null;
    if (process.platform !== "win32" || !root) {
      notify2(failure("WINDOWS_UNAVAILABLE", "Windows operation unavailable."));
      return Promise.resolve();
    }
    const executable = import_node_path.win32.join(root, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
    const helperEnv = trustedWindowsEnvironment(import_node_path.win32.join(root, "System32"));
    if (!helperEnv) {
      notify2(failure("WINDOWS_UNAVAILABLE", "Trusted helper environment unavailable."));
      return Promise.resolve();
    }
    helperEnv.IDEHUB_NATIVE_SOURCE = WINDOWS_NATIVE_SOURCE;
    return new Promise((done) => {
      const child2 = (0, import_node_child_process.spawn)(executable, ["-NoLogo", "-NoProfile", "-NonInteractive", "-EncodedCommand", COMMAND], {
        shell: false,
        windowsHide: true,
        cwd: import_node_path.win32.join(root, "System32"),
        stdio: ["pipe", "pipe", "pipe"],
        env: helperEnv
      });
      let reason, size = 0;
      const chunks = [];
      let cleanupFailed = false, stderrTail = "";
      const cleanupMarker = "SETTINGS_TEMP_CLEANUP_FAILED";
      const withCleanup = (message) => cleanupFailed ? message + " [" + cleanupMarker + "]" : message;
      const failureCode = (code) => request.op === "settingsReplace" ? "SETTINGS_SAVE_UNCERTAIN" : code;
      const stop = (code) => {
        reason ??= code;
        try {
          if (!child2.kill()) reason = "IO_TERMINATION_UNCONFIRMED";
        } catch {
          reason = "IO_TERMINATION_UNCONFIRMED";
        }
        notify2(failure(failureCode(reason), "Windows operation did not complete."));
      };
      const abort = () => stop("CANCELLED");
      const timer = setTimeout(() => stop("IO_TIMEOUT"), request.op === "consent" ? 6e4 : TIMEOUT_MS);
      signal.addEventListener("abort", abort, { once: true });
      const parse = (content) => {
        try {
          const p = JSON.parse(content);
          if (!p || typeof p !== "object" || !("ok" in p)) throw Error();
          if (p.ok === true && "value" in p) return { ok: true, value: p.value };
          if (p.ok === false && "error" in p && p.error && typeof p.error === "object" && "code" in p.error && typeof p.error.code === "string" && /^[A-Z_]+$/.test(p.error.code)) return failure(p.error.code, "Local operation failed.");
        } catch {
        }
        return failure("WINDOWS_RESPONSE_INVALID", "Invalid Windows response.");
      };
      child2.stdout.on("data", (chunk) => {
        if (reason) return;
        size += chunk.length;
        if (size > OUTPUT_LIMIT) {
          stop("IO_OUTPUT_LIMIT");
          return;
        }
        chunks.push(chunk);
      });
      child2.stderr.on("data", (chunk) => {
        if (request.op !== "settingsReplace" || cleanupFailed) return;
        const combined = stderrTail + chunk.toString("utf8");
        cleanupFailed = combined.includes(cleanupMarker);
        stderrTail = combined.slice(-(cleanupMarker.length - 1));
      });
      child2.stdin.on("error", () => stop("WINDOWS_IO_UNAVAILABLE"));
      child2.on("error", () => {
        reason ??= "WINDOWS_IO_UNAVAILABLE";
        notify2(failure(failureCode(reason), "Windows operation failed."));
      });
      child2.once("close", (code) => {
        clearTimeout(timer);
        signal.removeEventListener("abort", abort);
        if (reason || code !== 0) {
          notify2(failure(failureCode(reason ?? "WINDOWS_IO_UNAVAILABLE"), withCleanup("Windows operation failed.")));
          done();
          return;
        }
        const result = parse(Buffer.concat(chunks).toString("utf8").trim());
        if (result.ok) notify2({ ok: true, value: result.value });
        else if (request.op === "settingsReplace" && result.error.code !== "SETTINGS_CONFLICT") notify2(failure("SETTINGS_SAVE_UNCERTAIN", withCleanup("Settings commit status unknown.")));
        else notify2(failure(result.error.code, withCleanup(result.error.message)));
        done();
      });
      const input = JSON.stringify(request) + "\n";
      child2.stdin.end(input, "utf8");
      if (signal.aborted) abort();
    });
  }
  async check(value, kind, signal) {
    const path = this.normalizeLocalPath(value);
    if (!path) return { availability: "unknown", reason: "UNSUPPORTED_PATH" };
    const result = await this.request({ op: "check", path, kind }, signal);
    if (!result.ok) return { availability: "unknown", reason: result.error.code };
    const checked = result.value;
    if (checked?.availability === "exists" && checked.path === path && checked.kind === kind && identityValid(checked.identity) && ancestorsValid(checked.ancestors) && deviceValid(checked.volumeDevice)) return checked;
    if ((checked?.availability === "missing" || checked?.availability === "unknown") && typeof checked.reason === "string") return checked;
    return { availability: "unknown", reason: "WINDOWS_RESPONSE_INVALID" };
  }
  async probeLocal(value, signal) {
    const checked = await this.check(value, "directory", signal);
    return checked.availability === "exists" ? { availability: "exists", identity: checked.identity } : checked;
  }
  async listDirectories(value, limit2, signal) {
    const path = this.normalizeLocalPath(value);
    if (!path) return failure("UNSUPPORTED_PATH", "Unsupported directory path.");
    if (!Number.isInteger(limit2) || limit2 < 1 || limit2 > DISCOVERY_LIMITS.candidates) return failure("INVALID_LIMIT", "Directory limit invalid.");
    const result = await this.request({ op: "list", path, limit: limit2 }, signal);
    if (!result.ok) return result;
    const v = result.value;
    if (!Array.isArray(v?.names) || v.names.length > limit2 || !v.names.every((n) => typeof n === "string") || typeof v.truncated !== "boolean") return failure("WINDOWS_RESPONSE_INVALID", "Directory result invalid.");
    const names = v.names.filter((n) => n.length > 0 && n !== "." && n !== ".." && !/[\\/]/.test(n) && !invalidSegment.test(n));
    return { ok: true, value: { names, truncated: v.truncated || names.length !== v.names.length } };
  }
  async readUtf8(value, maxBytes, signal) {
    const path = this.normalizeLocalPath(value);
    if (!path) return failure("UNSUPPORTED_PATH", "Unsupported file path.");
    if (!Number.isInteger(maxBytes) || maxBytes < 1 || maxBytes > DISCOVERY_LIMITS.xmlBytes) return failure("INVALID_LIMIT", "File limit invalid.");
    let result = await this.request({ op: "read", path, limit: maxBytes }, signal);
    if (!result.ok && result.error.code === "FILE_CHANGED" && !signal.aborted) {
      await new Promise((resolve) => setTimeout(resolve, 50));
      result = await this.request({ op: "read", path, limit: maxBytes }, signal);
    }
    if (!result.ok) return result;
    if (typeof result.value !== "string" || result.value.length > Math.ceil(maxBytes / 3) * 4) return failure("FILE_TOO_LARGE", "File exceeds size limit.");
    try {
      const bytes = Buffer.from(result.value, "base64");
      if (bytes.length > maxBytes) return failure("FILE_TOO_LARGE", "File exceeds size limit.");
      return { ok: true, value: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
    } catch {
      return failure("INVALID_UTF8", "File is not valid UTF-8.");
    }
  }
  async inspectInstallation(root, launcher, signal) {
    const path = this.normalizeLocalPath(root);
    if (!path || !/^bin[\\/][a-z]+64\.exe$/.test(launcher)) return failure("INSTALL_PATH_INVALID", "Invalid installation inspection.");
    const result = await this.request({ op: "inspect", path, launcher: launcher.replaceAll("/", "\\"), limit: DISCOVERY_LIMITS.metadataBytes }, signal);
    if (!result.ok) return result;
    const v = result.value;
    if (typeof v?.metadata !== "string" || v.metadata.length > Math.ceil(DISCOVERY_LIMITS.metadataBytes / 3) * 4 || !identityValid(v.rootIdentity) || !identityValid(v.launcherIdentity) || !ancestorsValid(v.ancestors) || !deviceValid(v.volumeDevice)) return failure("WINDOWS_RESPONSE_INVALID", "Invalid installation response.");
    try {
      const bytes = Buffer.from(v.metadata, "base64");
      if (bytes.length > DISCOVERY_LIMITS.metadataBytes) return failure("FILE_TOO_LARGE", "Metadata exceeds size limit.");
      return { ok: true, value: { ...v, metadata: new TextDecoder("utf-8", { fatal: true }).decode(bytes) } };
    } catch {
      return failure("INVALID_UTF8", "Invalid metadata encoding.");
    }
  }
  /** The directory argument is host-owned and bound at construction, never UI input. */
  settingsFile(dataRoot) {
    const path = this.normalizeLocalPath(dataRoot);
    const fail = () => failure("SETTINGS_ROOT_INVALID", "Plugin settings directory is unavailable.");
    const signal = () => new AbortController().signal;
    let bound;
    let pendingWrite = false;
    return {
      read: async () => {
        if (!path) return fail();
        if (pendingWrite) return failure("SETTINGS_RECOVERY_PENDING", "Previous settings helper has not physically ended.");
        const result = await this.request({ op: "settingsRead", path }, signal());
        if (!result.ok) return result;
        const v = result.value;
        if (!v || !identityValid(v.rootIdentity) || !deviceValid(v.volumeDevice)) return failure("WINDOWS_RESPONSE_INVALID", "Settings directory identity unavailable.");
        if (bound && (bound.rootIdentity !== v.rootIdentity || bound.volumeDevice.toLowerCase() !== v.volumeDevice.toLowerCase())) return failure("SETTINGS_ROOT_CHANGED", "Plugin settings directory changed; restart the host instance.");
        bound = { rootIdentity: v.rootIdentity, volumeDevice: v.volumeDevice };
        if (v.content === null) return { ok: true, value: null };
        if (typeof v.content !== "string" || v.content.length > Math.ceil(SETTINGS_MAX_BYTES / 3) * 4) return failure("SETTINGS_TOO_LARGE", "Settings exceed the size limit.");
        try {
          const bytes = Buffer.from(v.content, "base64");
          if (bytes.length > SETTINGS_MAX_BYTES || bytes.toString("base64") !== v.content) return failure("SETTINGS_ENCODING_INVALID", "Invalid settings encoding.");
          return { ok: true, value: new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes) };
        } catch {
          return failure("SETTINGS_ENCODING_INVALID", "Invalid settings encoding.");
        }
      },
      replace: async (expected, content) => {
        if (!path || !bound) return fail();
        if (pendingWrite) return failure("SETTINGS_SAVE_UNCERTAIN", "Previous settings helper has not physically ended.");
        if (Buffer.byteLength(content, "utf8") > SETTINGS_MAX_BYTES || expected !== null && Buffer.byteLength(expected, "utf8") > SETTINGS_MAX_BYTES) return failure("SETTINGS_TOO_LARGE", "Settings exceed the size limit.");
        pendingWrite = true;
        const result = await this.request({ op: "settingsReplace", path, ...bound, expectedExists: expected !== null, expected: expected === null ? "" : Buffer.from(expected, "utf8").toString("base64"), content: Buffer.from(content, "utf8").toString("base64") }, signal(), () => {
          pendingWrite = false;
        });
        if (result.ok && result.value !== true) return failure("SETTINGS_SAVE_UNCERTAIN", "Settings commit status unknown.");
        return result;
      }
    };
  }
  /** Trusted composition only; callers cannot choose dialog content or return its answer. */
  async consent(request, signal) {
    const result = await this.request({ op: "consent", ...request }, signal);
    if (!result.ok) return result;
    return result.value === true ? { ok: true, value: true } : failure("CONFIRMATION_CANCELLED", "Native confirmation was not granted.");
  }
  async checkLaunch(root, launcher, project, signal) {
    const path = this.normalizeLocalPath(root), projectPath = this.normalizeLocalPath(project);
    if (!path || path !== root || !projectPath || projectPath !== project || !/^bin[\\/][a-z]+64\.exe$/.test(launcher)) return failure("UNSUPPORTED_PATH", "Launch path is not supported.");
    const result = await this.request({ op: "launchCheck", path, launcher: launcher.replaceAll("/", "\\"), project: projectPath, limit: DISCOVERY_LIMITS.metadataBytes }, signal);
    if (!result.ok) return result;
    const v = result.value;
    if (!v || !identityValid(v.rootIdentity) || !identityValid(v.launcherIdentity) || !identityValid(v.projectIdentity) || !ancestorsValid(v.ancestors) || !deviceValid(v.volumeDevice) || typeof v.metadata !== "string" || v.metadata.length > Math.ceil(DISCOVERY_LIMITS.metadataBytes / 3) * 4) return failure("WINDOWS_RESPONSE_INVALID", "Invalid launch check.");
    try {
      const bytes = Buffer.from(v.metadata, "base64");
      if (bytes.length > DISCOVERY_LIMITS.metadataBytes || bytes.toString("base64") !== v.metadata) return failure("WINDOWS_RESPONSE_INVALID", "Invalid metadata encoding.");
      return { ok: true, value: { ...v, metadata: new TextDecoder("utf-8", { fatal: true }).decode(bytes) } };
    } catch {
      return failure("WINDOWS_RESPONSE_INVALID", "Invalid launch check.");
    }
  }
  async roots(signal) {
    const result = await this.request({ op: "roots" }, signal);
    if (!result.ok) return result;
    const v = result.value;
    if (typeof v?.home !== "string" || typeof v.roaming !== "string" || typeof v.local !== "string" || !Array.isArray(v.programFiles) || !v.programFiles.every((p) => typeof p === "string")) return failure("WINDOWS_RESPONSE_INVALID", "Known folders unavailable.");
    return result;
  }
  async registrations(signal) {
    const result = await this.request({ op: "registry" }, signal);
    if (!result.ok) return result;
    const v = result.value;
    if (!Array.isArray(v?.entries) || v.entries.length > DISCOVERY_LIMITS.candidates || typeof v.truncated !== "boolean" || typeof v.incomplete !== "boolean" || !Number.isInteger(v.successfulViews) || !Number.isInteger(v.failedViews) || v.successfulViews < 0 || v.failedViews < 0 || v.successfulViews + v.failedViews !== 4 || !v.entries.every((e) => e !== null && typeof e === "object" && (e.scope === "hklm" || e.scope === "hkcu") && typeof e.displayName === "string" && typeof e.installRoot === "string")) return failure("WINDOWS_RESPONSE_INVALID", "Registry result invalid.");
    return result;
  }
};

// src/domain/projects.ts
var fold = (s) => s.toLowerCase();
var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
var validTime = (n) => typeof n === "number" && Number.isSafeInteger(n) && n > 0 ? n : null;
function activity(raw) {
  const a = validTime(raw.openedAt), b = validTime(raw.activatedAt);
  return a === null ? b : b === null ? a : Math.max(a, b);
}
function newer(a, b) {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return b - a;
}
function basename(path) {
  return path.replace(/[\\/]+$/, "").split(/[\\/]/).pop() || path;
}
function stableInstallationId(item) {
  return item.rootIdentity && item.launcherIdentity && item.validationStatus !== "invalid" ? item.productId + ":object:" + item.rootIdentity + ":" + item.launcherIdentity : item.productId + ":path:" + item.installRoot;
}
function stableVersion(v) {
  return v !== "unknown" && v.channel === "stable";
}
function compareVersion(a, b) {
  return b.major - a.major || b.minor - a.minor || b.patch - a.patch;
}
function chooseInstallation(product3, contributions, installations, settings) {
  const candidates = installations.filter((i) => i.productId === product3 && i.validationStatus === "verified" && !!i.rootIdentity && !!i.launcherIdentity);
  const ids = [...new Set(candidates.map((i) => i.id))].sort(cmp);
  const available = new Set(ids);
  if (!ids.length) return { candidateIds: ids, reason: "none" };
  const paired = [...new Set(contributions.map((c) => c.source.preferredInstallationId).filter((id) => !!id && available.has(id)))];
  if (paired.length > 1) return { candidateIds: ids, reason: "conflict" };
  if (paired.length === 1) return { candidateIds: ids, defaultId: paired[0], reason: "source" };
  const preferred = settings.preferencesByProduct[product3];
  if (preferred && available.has(preferred)) return { candidateIds: ids, defaultId: preferred, reason: "product" };
  let bestTime = null;
  for (const c of contributions) if (c.time !== null && (bestTime === null || c.time > bestTime)) bestTime = c.time;
  const latest = bestTime === null ? [] : contributions.filter((c) => c.time === bestTime);
  const lines = new Set(latest.map((c) => c.source.version === "unknown" ? "unknown" : c.source.version.major + "." + c.source.version.minor));
  const line = lines.size === 1 && !lines.has("unknown") ? [...lines][0] : void 0;
  const stable = candidates.flatMap((i) => stableVersion(i.version) ? [{ i, v: i.version }] : []);
  const matching = line ? stable.filter((x) => x.v.major + "." + x.v.minor === line) : [];
  const ranked = (matching.length ? matching : stable).sort((a, b) => compareVersion(a.v, b.v) || cmp(a.i.id, b.i.id));
  if (!ranked.length || ranked[1] && compareVersion(ranked[0].v, ranked[1].v) === 0) return { candidateIds: ids, reason: "choose" };
  return { candidateIds: ids, defaultId: ranked[0].i.id, reason: "version" };
}
var ProjectAccumulator = class {
  groups = /* @__PURE__ */ new Map();
  add(source, records) {
    if (!source.enabled) return;
    for (const raw of records) {
      if (raw.sourceId !== source.id || !raw.rawPath) continue;
      const local = !!raw.normalizedPath && !raw.pathIssue;
      const canonical = local ? raw.normalizedPath : raw.rawPath;
      const id = source.productId + ":" + (local ? "local:" : "unknown:") + fold(canonical.replaceAll("/", "\\"));
      const at2 = activity(raw);
      const name = raw.displayName?.trim() || basename(canonical);
      const representativeKey = JSON.stringify([fold(name), name, fold(canonical), canonical, raw.rawPath, source.id]);
      let g = this.groups.get(id);
      if (!g) {
        g = { id, productId: source.productId, local, canonicalPath: canonical, displayPath: raw.rawPath, displayName: name, last: at2, representativeKey, contributions: /* @__PURE__ */ new Map(), variants: /* @__PURE__ */ new Set() };
        this.groups.set(id, g);
      } else if (newer(at2, g.last) < 0 || at2 === g.last && cmp(representativeKey, g.representativeKey) < 0) {
        g.last = at2;
        g.canonicalPath = canonical;
        g.displayPath = raw.rawPath;
        g.displayName = name;
        g.representativeKey = representativeKey;
      }
      g.variants.add(canonical);
      const previous = g.contributions.get(source.id);
      if (!previous || newer(at2, previous.time) < 0) g.contributions.set(source.id, { source, time: at2 });
    }
  }
  paths() {
    return [...this.groups.values()].filter((g) => g.local).flatMap((g) => [...g.variants].sort(cmp).map((path) => ({ id: JSON.stringify([g.id, path]), path })));
  }
  items(installations, settings, probes) {
    return [...this.groups.values()].map((g) => {
      const variants = [...g.variants].sort(cmp);
      const evidence = variants.map((path) => probes.get(JSON.stringify([g.id, path]))?.result);
      const representative = probes.get(JSON.stringify([g.id, g.canonicalPath]))?.result;
      const agreed = variants.length === 1 || evidence.every((p) => p?.availability === "exists" && !!p.identity && p.identity === representative?.identity);
      const state = !g.local ? { availability: "unknown", reason: "UNSUPPORTED_LOCAL_PATH" } : evidence.some((p) => !p) ? { availability: "unknown", reason: "PROBE_PENDING" } : !agreed ? { availability: "unknown", reason: "PATH_IDENTITY_COLLISION" } : representative ?? { availability: "unknown", reason: "PROBE_PENDING" };
      const choice = chooseInstallation(g.productId, [...g.contributions.values()], installations, settings);
      const unavailablePreferenceIds = [...new Set([...g.contributions.values()].map((c) => c.source.preferredInstallationId).concat(settings.preferencesByProduct[g.productId]).filter((id) => !!id && !choice.candidateIds.includes(id)))].sort(cmp);
      return {
        id: g.id,
        productId: g.productId,
        canonicalPath: g.canonicalPath,
        displayPath: g.displayPath,
        displayName: g.displayName,
        lastActivityAt: g.last,
        sourceIds: [...g.contributions.keys()].sort(cmp),
        pathVariants: variants,
        installationIds: state.reason === "PATH_IDENTITY_COLLISION" ? [] : choice.candidateIds,
        ...choice.defaultId && state.reason !== "PATH_IDENTITY_COLLISION" ? { defaultInstallationId: choice.defaultId } : {},
        ...state.availability === "exists" && state.identity ? { projectIdentity: state.identity } : {},
        installationChoice: choice.reason,
        ...unavailablePreferenceIds.length ? { unavailablePreferenceIds } : {},
        availability: state.availability,
        ...state.reason ? { availabilityReason: state.reason } : {}
      };
    }).sort(compareProjects);
  }
};
function compareProjects(a, b) {
  return newer(a.lastActivityAt, b.lastActivityAt) || cmp(fold(a.displayName), fold(b.displayName)) || cmp(fold(a.canonicalPath), fold(b.canonicalPath)) || cmp(a.productId, b.productId) || cmp(a.id, b.id);
}
function queryProjects(items, query, hideMissing, productNames, productId) {
  const words = fold(query.trim()).split(/\s+/u).filter(Boolean);
  return items.filter((item) => {
    if (hideMissing && item.availability === "missing" || productId && item.productId !== productId) return false;
    const haystack = fold([item.displayName, item.displayPath, item.canonicalPath, item.productId, productNames[item.productId] ?? "", ...item.pathVariants ?? []].join("\n"));
    return words.every((word) => haystack.includes(word));
  });
}

// src/application/hub-ports.ts
function manualBinding(i) {
  if (i.validationStatus === "invalid" || !i.rootIdentity || !i.launcherIdentity) return void 0;
  return { productId: i.productId, installRoot: i.installRoot, launcherPath: i.launcherPath, rootIdentity: i.rootIdentity, launcherIdentity: i.launcherIdentity };
}

// src/application/ide-hub.ts
function copy(value) {
  return JSON.parse(JSON.stringify(value));
}
function sameInstall(a, b) {
  return a.id === b.id && a.productId === b.productId && a.installRoot === b.installRoot && a.launcherPath === b.launcherPath && a.rootIdentity === b.rootIdentity && a.launcherIdentity === b.launcherIdentity && b.validationStatus === "verified";
}
var IdeHub = class {
  constructor(scanner, probe, store, launcher, inspector, productNames, normalizePath) {
    this.scanner = scanner;
    this.probe = probe;
    this.store = store;
    this.launcher = launcher;
    this.inspector = inspector;
    this.productNames = productNames;
    this.normalizePath = normalizePath;
  }
  settings = defaultSettings();
  revision = 0;
  writable = false;
  resettable = false;
  recoveryRequired = false;
  initialized = false;
  initTask;
  settingsDiagnostic;
  recoveryTask;
  generation = 0;
  snapshot = { generation: 0, revision: 0, stale: true, projects: [], installations: [], installationStatus: "pending" };
  active;
  latest;
  running;
  requested = false;
  suspended = false;
  sessionEpoch = 0;
  previewController;
  saveTail = Promise.resolve();
  saving = 0;
  previewToken = 0;
  preview;
  launchControllers = /* @__PURE__ */ new Set();
  initialize() {
    if (this.initTask) return this.initTask;
    this.initTask = (async () => {
      const loaded = await this.store.load().catch(() => ({ settings: defaultSettings(), writable: false, resettable: false, diagnostic: diagnostic("SETTINGS_READ_FAILED", "Settings unavailable; read-only.") }));
      this.settings = copy(loaded.settings);
      this.writable = loaded.writable;
      this.resettable = loaded.resettable;
      const permanent = ["SETTINGS_VERSION_UNSUPPORTED", "SETTINGS_SCHEMA_UNDETERMINED", "SETTINGS_CORRUPT", "SETTINGS_ENCODING_INVALID", "SETTINGS_TOO_LARGE", "SETTINGS_ROOT_CHANGED", "SETTINGS_ROOT_INVALID"];
      this.recoveryRequired = !loaded.writable && !permanent.includes(loaded.diagnostic?.code ?? "");
      this.settingsDiagnostic = loaded.diagnostic;
      this.initialized = true;
    })();
    return this.initTask;
  }
  /** Re-enter after conflict only; SettingsFile refuses while an uncertain writer still holds a physical slot. */
  recoverSettings() {
    if (this.recoveryTask) return this.recoveryTask;
    this.recoveryTask = (async () => {
      await this.saveTail;
      if (!this.recoveryRequired) return;
      this.invalidate();
      this.initialized = false;
      this.initTask = void 0;
      await this.initialize();
    })().finally(() => {
      this.recoveryTask = void 0;
    });
    return this.recoveryTask;
  }
  getSettings() {
    return copy({ settings: this.settings, writable: this.initialized && this.writable, resettable: this.initialized && this.resettable, ...this.settingsDiagnostic ? { diagnostic: this.settingsDiagnostic } : {} });
  }
  current(round) {
    return this.active === round && round.revision === this.revision && !round.controller.signal.aborted;
  }
  publish(round) {
    if (!this.current(round) || !round.healthy) return;
    this.snapshot = { generation: round.generation, revision: round.revision, stale: !this.writable, projects: round.accumulator.items(round.installations, round.settings, round.probes), installations: round.installations, installationStatus: round.installationStatus };
  }
  stale() {
    this.snapshot = { ...this.snapshot, stale: true };
  }
  invalidate() {
    this.revision++;
    this.stale();
    this.active?.controller.abort();
    this.preview = void 0;
    this.previewController?.abort();
    for (const controller of this.launchControllers) controller.abort();
  }
  /** Coalesced single flight: an aborted round retains its physical slots until it settles. */
  refresh() {
    if (this.suspended) return Promise.resolve();
    this.requested = true;
    if (!this.running) {
      this.running = (async () => {
        await this.initialize();
        while (this.requested && !this.suspended) {
          this.requested = false;
          const round = { generation: ++this.generation, revision: this.revision, controller: new AbortController(), settings: copy(this.settings), accumulator: new ProjectAccumulator(), probes: /* @__PURE__ */ new Map(), reports: /* @__PURE__ */ new Map(), diagnostics: [], installations: [], installationStatus: "pending", healthy: false, progress: "scanning" };
          this.active = this.latest = round;
          try {
            await this.run(round);
          } catch {
            if (this.current(round)) {
              round.progress = "failed";
              round.diagnostics.push(diagnostic("REFRESH_FAILED", "Refresh failed."));
              if (!round.healthy) this.stale();
            }
          } finally {
            if (this.active === round) this.active = void 0;
          }
        }
      })().finally(() => {
        this.running = void 0;
        if (this.requested) void this.refresh();
      });
    }
    return this.running;
  }
  resume() {
    this.suspended = false;
  }
  suspend() {
    this.sessionEpoch++;
    this.suspended = true;
    this.cancelRefresh();
    this.previewToken++;
    this.preview = void 0;
    this.previewController?.abort();
    for (const c of this.launchControllers) c.abort();
  }
  cancelRefresh() {
    this.requested = false;
    if (this.active && this.snapshot.generation === this.active.generation) this.stale();
    this.active?.controller.abort();
    if (this.latest?.progress === "scanning") this.latest.progress = "idle";
  }
  async run(round) {
    const signal = round.controller.signal;
    const result = await this.scanner.scan(round.settings, signal, {
      enumerated: (result2) => {
        if (!this.current(round)) return;
        for (const source of result2.sources) round.reports.set(source.id, { source, status: source.enabled ? "pending" : "disabled", records: 0, diagnostics: [] });
      },
      source: (source, read) => {
        if (!this.current(round) || !source.enabled) return;
        if (!read.ok && source.origin === "auto" && read.error.code === "PATH_MISSING") {
          round.reports.delete(source.id);
          return;
        }
        round.reports.set(source.id, { source, status: read.ok ? "succeeded" : "failed", records: read.ok ? read.value.projects.length : 0, diagnostics: read.ok ? read.value.diagnostics : [diagnostic(read.error.code, "History source unavailable.")], scannedAt: Date.now() });
        if (read.ok) {
          round.accumulator.add(source, read.value.projects);
          round.healthy = true;
          this.publish(round);
        }
      },
      installations: (result2) => {
        if (!this.current(round)) return;
        round.installationStatus = result2.ok ? result2.value.status : "failed";
        round.installations = result2.ok && result2.value.status !== "failed" && result2.value.status !== "cancelled" ? result2.value.installations.map((i) => ({ ...i, id: stableInstallationId(i) })) : [];
        round.diagnostics.push(...result2.ok ? result2.value.diagnostics : [diagnostic(result2.error.code, "Installation discovery failed.")]);
        this.publish(round);
      }
    });
    if (!this.current(round) || result.cancelled) return;
    round.diagnostics.push(...result.sources.diagnostics);
    if (!round.healthy) {
      if (result.sources.status === "complete") {
        round.healthy = true;
        this.publish(round);
      } else {
        round.progress = "failed";
        this.stale();
        return;
      }
    }
    let probed = 0;
    await mapBounded(round.accumulator.paths(), signal, async (item) => {
      const state = await this.probe.probeLocal(item.path, signal).catch(() => ({ availability: "unknown", reason: "PROJECT_PROBE_FAILED" }));
      if (this.current(round)) round.probes.set(item.id, { path: item.path, result: state });
      return item.id;
    }, () => {
      if (++probed === 1 || probed % 32 === 0) this.publish(round);
    });
    if (!this.current(round)) return;
    round.progress = result.sources.status === "complete" && round.installationStatus === "complete" ? "completed" : "failed";
    this.publish(round);
  }
  search(query, filters = {}) {
    if (typeof query !== "string" || query.length > 2048) query = "";
    const round = this.latest;
    const reports = [...round?.reports.values() ?? []];
    const progress = { status: !this.suspended && (this.running || this.requested) ? "scanning" : round?.progress ?? "idle", succeeded: reports.filter((r) => r.status === "succeeded").length, failed: reports.filter((r) => r.status === "failed").length, pending: reports.filter((r) => r.status === "pending").length };
    const diagnostics = [...this.settingsDiagnostic ? [this.settingsDiagnostic] : [], ...round?.diagnostics ?? []];
    return copy({ generation: this.snapshot.generation, stale: this.snapshot.stale, projects: queryProjects(this.snapshot.projects, query, filters.hideMissing ?? this.settings.hideMissing, this.productNames, filters.productId), progress, installationStatus: round?.installationStatus ?? this.snapshot.installationStatus, snapshotInstallationStatus: this.snapshot.installationStatus, diagnostics });
  }
  listSources() {
    return copy([...this.latest?.reports.values() ?? []].sort((a, b) => a.source.id < b.source.id ? -1 : a.source.id > b.source.id ? 1 : 0));
  }
  listSnapshotInstallations(generation) {
    return generation === this.snapshot.generation ? copy(this.snapshot.installations) : [];
  }
  listInstallations() {
    return copy(this.latest?.installationStatus === "pending" ? this.snapshot.installations : this.latest?.installations ?? this.snapshot.installations);
  }
  serializeSave(fn) {
    this.saving++;
    for (const controller of this.launchControllers) controller.abort();
    const task = this.saveTail.then(fn, fn).finally(() => {
      this.saving--;
    });
    this.saveTail = task.catch(() => void 0);
    return task;
  }
  async apply(next) {
    const saved = await this.store.save(next).catch(() => failure("SETTINGS_SAVE_UNCERTAIN", "Settings commit status unknown."));
    if (saved.ok) {
      this.settings = copy(next);
      this.writable = true;
      this.resettable = true;
      this.recoveryRequired = false;
      this.settingsDiagnostic = void 0;
      this.invalidate();
      void this.refresh();
    } else if (saved.error.code === "SETTINGS_CONFLICT" || saved.error.code === "SETTINGS_SAVE_UNCERTAIN") {
      this.writable = false;
      this.resettable = false;
      this.recoveryRequired = true;
      this.settingsDiagnostic = diagnostic(saved.error.code, saved.error.message);
      this.invalidate();
    }
    return saved;
  }
  /** Untrusted bridge input may change preferences and remove confirmations, never create one. */
  updateSettings(input) {
    const epoch = this.sessionEpoch;
    return this.serializeSave(async () => {
      await this.initialize();
      if (this.suspended || epoch !== this.sessionEpoch) return failure("STALE_SELECTION", "Plugin session ended.");
      const next = decodeSettings(input);
      if (!next.ok) return next;
      if (!this.writable) return failure("SETTINGS_READ_ONLY", "Settings are read-only.");
      const allowed = new Set(this.settings.manualInstallations.map((i) => JSON.stringify(i)));
      if (next.value.manualInstallations.some((i) => !allowed.has(JSON.stringify(i)))) return failure("CONFIRMATION_REQUIRED", "New or changed installation must be confirmed from a trusted preview.");
      const normalizedSources = [];
      const canonicalIds = /* @__PURE__ */ new Set(), disabled = new Set(next.value.disabledSourceIds);
      for (const source of next.value.manualSources) {
        const path = this.normalizePath(source.xmlPath);
        if (!path || !path.toLowerCase().endsWith("\\recentprojects.xml") || !Object.hasOwn(this.productNames, source.productId)) return failure("SOURCE_INVALID", "Unsupported history source or product.");
        const id = source.productId + ":" + path.toLowerCase();
        if (canonicalIds.has(id)) return failure("SOURCE_DUPLICATE", "Duplicate history source.");
        canonicalIds.add(id);
        if (disabled.has(source.id)) disabled.add(id);
        normalizedSources.push({ ...source, id, xmlPath: path });
      }
      return this.apply({ ...next.value, manualSources: normalizedSources, disabledSourceIds: [...disabled] });
    });
  }
  cancelInstallationPreview() {
    this.previewToken++;
    this.preview = void 0;
    this.previewController?.abort();
  }
  async previewInstallation(productId, root) {
    await this.initialize();
    const revision2 = this.revision, token = ++this.previewToken;
    this.preview = void 0;
    this.previewController?.abort();
    const controller = new AbortController();
    this.previewController = controller;
    if (this.suspended) return failure("STALE_SELECTION", "Plugin session ended.");
    const result = await this.inspector.inspect(productId, root, controller.signal).catch(() => failure("INSTALL_PREVIEW_FAILED", "Installation preview failed."));
    if (this.suspended || controller.signal.aborted || token !== this.previewToken || revision2 !== this.revision) return failure("STALE_SELECTION", "Installation preview expired.");
    if (!result.ok) return result;
    const installation = { ...result.value, id: stableInstallationId(result.value) };
    if (!manualBinding(installation)) return failure("INSTALL_INVALID", "Installation cannot be confirmed.");
    this.preview = { token, installation, revision: revision2 };
    return { ok: true, value: copy({ token, installation }) };
  }
  confirmInstallation(token, confirmed) {
    const epoch = this.sessionEpoch;
    return this.serializeSave(async () => {
      await this.initialize();
      if (this.suspended || epoch !== this.sessionEpoch) return failure("STALE_SELECTION", "Plugin session ended.");
      if (confirmed !== true) return failure("CONFIRMATION_REQUIRED", "Confirm the displayed installation.");
      const preview2 = this.preview;
      this.preview = void 0;
      if (!this.writable || !preview2 || preview2.token !== token || preview2.revision !== this.revision) return failure("STALE_SELECTION", "Installation preview expired.");
      const controller = new AbortController();
      this.previewController = controller;
      const fresh = await this.inspector.inspect(preview2.installation.productId, preview2.installation.installRoot, controller.signal).catch(() => failure("INSTALL_PREVIEW_FAILED", "Installation preview failed."));
      if (this.suspended || controller.signal.aborted || preview2.revision !== this.revision || preview2.token !== this.previewToken) return failure("STALE_SELECTION", "Plugin session ended.");
      if (!fresh.ok) return fresh;
      const binding = manualBinding(fresh.value), previous = manualBinding(preview2.installation);
      if (!binding || JSON.stringify(binding) !== JSON.stringify(previous)) return failure("INSTALL_RECONFIRM_REQUIRED", "Installation identity changed; preview again.");
      const next = { ...this.settings, manualInstallations: [...this.settings.manualInstallations.filter((i) => i.productId !== binding.productId || i.installRoot !== binding.installRoot), binding] };
      const checked = decodeSettings(next);
      return checked.ok ? this.apply(checked.value) : checked;
    });
  }
  resetSettings(confirmed) {
    const epoch = this.sessionEpoch;
    return this.serializeSave(async () => {
      await this.initialize();
      if (this.suspended || epoch !== this.sessionEpoch) return failure("STALE_SELECTION", "Plugin session ended.");
      const saved = await this.store.reset(confirmed).catch(() => failure("SETTINGS_SAVE_UNCERTAIN", "Settings commit status unknown."));
      if (saved.ok) {
        this.settings = defaultSettings();
        this.writable = true;
        this.resettable = true;
        this.recoveryRequired = false;
        this.settingsDiagnostic = void 0;
        this.invalidate();
        void this.refresh();
      } else if (saved.error.code === "SETTINGS_CONFLICT" || saved.error.code === "SETTINGS_SAVE_UNCERTAIN") {
        this.writable = false;
        this.resettable = false;
        this.recoveryRequired = true;
        this.settingsDiagnostic = diagnostic(saved.error.code, saved.error.message);
        this.invalidate();
      }
      return saved;
    });
  }
  async launch(generation, projectId, installationId) {
    const snap = this.snapshot;
    if (this.suspended || !this.initialized || !this.writable || this.saving || snap.stale || snap.generation !== generation || snap.revision !== this.revision) return failure("STALE_SELECTION", "Refresh before launching.");
    if (this.launchControllers.size) return failure("BUSY", "Another launch request is in progress.");
    const project = snap.projects.find((p) => p.id === projectId);
    if (!project || project.availability !== "exists" || !project.projectIdentity) return failure("PROJECT_UNAVAILABLE", "Project is not an available local directory.");
    const selectedId = installationId ?? project.defaultInstallationId;
    if (!selectedId) return failure(project.installationIds.length ? "INSTALLATION_CHOICE_REQUIRED" : "INSTALLATION_UNAVAILABLE", "Choose or confirm an installation.");
    const installation = snap.installations.find((i) => i.id === selectedId);
    if (!installation || !project.installationIds.includes(selectedId) || installation.productId !== project.productId || installation.validationStatus !== "verified") return failure("INSTALLATION_UNAVAILABLE", "Selected installation is not authorized.");
    const revision2 = this.revision, controller = new AbortController();
    this.launchControllers.add(controller);
    const stillCurrent = () => {
      const now = this.snapshot, p = now.projects.find((p2) => p2.id === projectId), i = now.installations.find((i2) => i2.id === selectedId);
      return !this.suspended && !controller.signal.aborted && !this.saving && this.writable && !now.stale && now.generation === generation && now.revision === revision2 && revision2 === this.revision && !!p && p.availability === "exists" && p.canonicalPath === project.canonicalPath && p.projectIdentity === project.projectIdentity && p.productId === project.productId && p.installationIds.includes(selectedId) && !!i && sameInstall(installation, i) && (installationId !== void 0 || p.defaultInstallationId === selectedId);
    };
    try {
      return await this.launcher.launch({ installation: copy(installation), project: copy(project), settings: copy(this.settings), signal: controller.signal, stillCurrent });
    } catch {
      return failure("LAUNCH_FAILED", "IDE launch failed.");
    } finally {
      this.launchControllers.delete(controller);
    }
  }
};

// src/infrastructure/settings-store.ts
var LocalSettingsStore = class {
  constructor(file) {
    this.file = file;
  }
  tail = Promise.resolve();
  expected = null;
  loaded = false;
  writable = false;
  resettable = false;
  serial(fn) {
    const next = this.tail.then(fn, fn);
    this.tail = next.catch(() => void 0);
    return next;
  }
  load() {
    return this.serial(async () => {
      this.loaded = true;
      this.writable = false;
      this.resettable = false;
      const raw = await this.file.read().catch(() => failure("SETTINGS_READ_FAILED", "Settings unavailable."));
      if (!raw.ok) return { settings: defaultSettings(), writable: false, resettable: false, diagnostic: diagnostic(raw.error.code, "Settings unavailable; read-only.") };
      this.expected = raw.value;
      if (raw.value === null) {
        this.writable = this.resettable = true;
        return { settings: defaultSettings(), writable: true, resettable: true };
      }
      const decoded = decodeSettingsText(raw.value);
      if (!decoded.ok) {
        this.resettable = decoded.error.code === "SETTINGS_CORRUPT";
        return { settings: defaultSettings(), writable: false, resettable: this.resettable, diagnostic: diagnostic(decoded.error.code, decoded.error.message) };
      }
      this.writable = this.resettable = true;
      return { settings: decoded.value, writable: true, resettable: true };
    });
  }
  async write(next) {
    const checked = decodeSettings(next);
    if (!checked.ok) return checked;
    const content = JSON.stringify(checked.value, null, 2) + "\n";
    if (new TextEncoder().encode(content).length > SETTINGS_MAX_BYTES) return failure("SETTINGS_TOO_LARGE", "Settings exceed the size limit.");
    const result = await this.file.replace(this.expected, content).catch(() => failure("SETTINGS_SAVE_UNCERTAIN", "Settings commit status unknown."));
    if (result.ok) {
      this.expected = content;
      this.writable = this.resettable = true;
    }
    if (!result.ok && (result.error.code === "SETTINGS_CONFLICT" || result.error.code === "SETTINGS_SAVE_UNCERTAIN")) {
      this.writable = this.resettable = false;
    }
    return result;
  }
  save(next) {
    return this.serial(async () => {
      if (!this.loaded || !this.writable) return failure("SETTINGS_READ_ONLY", "Settings are read-only.");
      return this.write(next);
    });
  }
  reset(confirmed) {
    return this.serial(async () => {
      if (confirmed !== true) return failure("CONFIRMATION_REQUIRED", "Confirm reset first.");
      if (!this.loaded || !this.resettable) return failure("SETTINGS_READ_ONLY", "Settings cannot be reset safely.");
      return this.write(defaultSettings());
    });
  }
};

// src/platform/windows/launcher.ts
var import_node_child_process2 = require("node:child_process");
var import_node_path2 = require("node:path");
var sameIdentity = (a, b) => a.productId === b.productId && a.installRoot === b.installRoot && a.launcherPath === b.launcherPath && a.rootIdentity === b.rootIdentity && a.launcherIdentity === b.launcherIdentity && !!a.rootIdentity && !!a.launcherIdentity && b.validationStatus === "verified";
var spawnVerifiedProcess = (exe, args, cwd, env) => new Promise((resolve) => {
  try {
    const child2 = (0, import_node_child_process2.spawn)(exe, [...args], { shell: false, windowsVerbatimArguments: false, cwd, env: { ...env }, detached: true, stdio: "ignore", windowsHide: false });
    let settled = false;
    const finish = (result) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(result);
      }
    };
    const timer = setTimeout(() => {
      child2.unref();
      finish(failure("LAUNCH_ACCEPTANCE_UNKNOWN", "Process acceptance could not be established; check before retrying."));
    }, 8e3);
    child2.on("error", () => finish(failure("LAUNCH_FAILED", "Windows rejected the launch request.")));
    child2.once("spawn", () => {
      child2.unref();
      finish({ ok: true, value: { accepted: true } });
    });
  } catch {
    resolve(failure("LAUNCH_FAILED", "Windows rejected the launch request."));
  }
});
var WindowsProjectLauncher = class {
  constructor(io2, verifier, processLaunch) {
    this.io = io2;
    this.verifier = verifier;
    this.processLaunch = processLaunch;
  }
  async launch(request) {
    const execute = this.processLaunch;
    if (!execute) return failure("LAUNCH_REVIEW_REQUIRED", "Execution adapter is not enabled.");
    const { installation, project, settings, signal, stillCurrent } = request;
    if (!stillCurrent() || signal.aborted) return failure("STALE_SELECTION", "Selection expired.");
    if (project.availability !== "exists" || !project.projectIdentity || installation.productId !== project.productId || installation.validationStatus !== "verified" || !project.installationIds.includes(installation.id)) return failure("INSTALLATION_UNAVAILABLE", "Selection is not authorized.");
    const fresh = await this.verifier.revalidate(installation, settings, signal);
    if (!fresh.ok) return fresh;
    if (!sameIdentity(installation, fresh.value.installation)) return failure("INSTALL_RECONFIRM_REQUIRED", "Installation identity or authorization changed.");
    const root = normalizeWindowsPath(installation.installRoot), path = normalizeWindowsPath(project.canonicalPath);
    if (!root || root !== installation.installRoot || !path || path !== project.canonicalPath || !/^bin[\\/][a-z]+64\.exe$/.test(fresh.value.launcherRelative)) return failure("UNSUPPORTED_PATH", "Launch path is not supported.");
    const exe = import_node_path2.win32.join(root, fresh.value.launcherRelative), cwd = import_node_path2.win32.dirname(exe);
    if (exe !== installation.launcherPath || normalizeWindowsPath(exe) !== exe) return failure("INSTALL_RECONFIRM_REQUIRED", "Installation launcher changed.");
    const env = trustedWindowsEnvironment(cwd);
    if (!env) return failure("LAUNCH_ENVIRONMENT_UNAVAILABLE", "Trusted launch environment unavailable.");
    if (!stillCurrent() || signal.aborted) return failure("STALE_SELECTION", "Selection expired.");
    const checked = await this.io.checkLaunch(root, fresh.value.launcherRelative, path, signal);
    if (!checked.ok) return checked;
    const v = checked.value;
    if (v.rootIdentity !== installation.rootIdentity || v.launcherIdentity !== installation.launcherIdentity) return failure("INSTALL_RECONFIRM_REQUIRED", "Installation identity changed.");
    if (v.projectIdentity !== project.projectIdentity) return failure("PROJECT_IDENTITY_CHANGED", "Project identity changed; refresh before launching.");
    const systemRoot = fresh.value.systemRoot;
    if (systemRoot && (!v.ancestors.includes(systemRoot.identity) || v.volumeDevice.toLowerCase() !== systemRoot.volumeDevice.toLowerCase())) return failure("INSTALL_RECONFIRM_REQUIRED", "System installation root identity changed.");
    let data;
    try {
      data = JSON.parse(v.metadata);
    } catch {
      return failure("INSTALL_METADATA_INVALID", "Installation metadata invalid.");
    }
    if (!data || typeof data !== "object" || !("productCode" in data) || typeof data.productCode !== "string" || !fresh.value.productCodes.includes(data.productCode)) return failure("INSTALL_PRODUCT_MISMATCH", "Installation product changed.");
    if (!stillCurrent() || signal.aborted) return failure("STALE_SELECTION", "Selection expired.");
    return execute(exe, [path], cwd, env);
  }
};

// src/providers/jetbrains/discovery.ts
var limit = DISCOVERY_LIMITS.candidates;
var key = (value) => value.toLowerCase();
var child = (base, ...names) => base.replace(/[\\/]+$/, "") + "\\" + names.join("\\");
var isWithin = (base, target) => key(target).startsWith(key(base).replace(/\\+$/, "") + "\\");
var sourceKey = (productId, path) => productId + ":" + key(path);
var installationKey = (productId, path) => productId + ":" + path;
function pathFailure(diags, code, message) {
  if (code !== "PATH_MISSING") diags.push(diagnostic(code, message));
}
var JetBrainsDiscovery = class {
  constructor(io2, settings, knownRoots) {
    this.io = io2;
    this.settings = settings;
    this.knownRoots = knownRoots;
  }
  async discoverSources(signal) {
    const diagnostics = [];
    const candidates = /* @__PURE__ */ new Map();
    let complete = true;
    let successfulInputs = 0;
    const add = (source) => {
      const path = this.io.normalizeLocalPath(source.xmlPath);
      if (!path || !/\\recentProjects\.xml$/i.test(path) || !productById(source.productId)) {
        diagnostics.push(diagnostic("SOURCE_INVALID", "Unsupported history source path or product."));
        complete = false;
        return;
      }
      const id = sourceKey(source.productId, path);
      if (!candidates.has(id) && candidates.size >= limit) {
        complete = false;
        return;
      }
      const enabled = source.enabled && !this.settings.disabledSourceIds.includes(id) && !this.settings.disabledSourceIds.includes(source.id);
      if (!candidates.has(id) || source.origin === "manual") candidates.set(id, { ...source, id, xmlPath: path, enabled });
    };
    for (const source of this.settings.manualSources.slice(0, limit)) add({ ...source, origin: "manual" });
    if (candidates.size) successfulInputs++;
    if (this.settings.manualSources.length > limit) complete = false;
    if (!this.knownRoots.ok) {
      complete = false;
      diagnostics.push(diagnostic(this.knownRoots.error.code, "Standard configuration roots unavailable."));
    } else {
      let remaining = limit;
      for (const family of ["JetBrains", "Google"]) {
        if (signal.aborted) break;
        const roaming = this.io.normalizeLocalPath(this.knownRoots.value.roaming);
        if (!roaming) {
          complete = false;
          diagnostics.push(diagnostic("ROOT_UNKNOWN", "Configuration root unavailable."));
          break;
        }
        const base = child(roaming, family);
        if (remaining <= 0) {
          complete = false;
          break;
        }
        const listed = await this.io.listDirectories(base, remaining, signal);
        if (!listed.ok) {
          pathFailure(diagnostics, listed.error.code, "Configuration root unavailable.");
          if (listed.error.code !== "PATH_MISSING") complete = false;
          else successfulInputs++;
          continue;
        }
        successfulInputs++;
        remaining -= listed.value.names.length;
        if (listed.value.truncated) complete = false;
        for (const name of [...listed.value.names].sort((a, b) => a.localeCompare(b))) {
          const match = configProduct(name, family);
          if (!match) continue;
          const path = child(base, name, "options", "recentProjects.xml");
          add({ id: sourceKey(match.product.id, path), productId: match.product.id, version: match.version, xmlPath: path, origin: "auto", enabled: true });
        }
      }
    }
    const status = signal.aborted ? "cancelled" : complete ? "complete" : successfulInputs ? "partial" : "failed";
    if (status === "partial" || status === "failed") diagnostics.push(diagnostic("SOURCE_DISCOVERY_PARTIAL", "Some configuration candidates were unavailable or limited."));
    return { sources: [...candidates.values()], diagnostics, complete: status === "complete", status };
  }
  async discover(signal) {
    const diagnostics = [];
    const candidates = /* @__PURE__ */ new Map();
    let limited = false;
    let successfulInputs = 0, failedInputs = 0;
    const add = (product3, rawRoot, origin, manual, containerHint = false) => {
      const root = this.io.normalizeLocalPath(rawRoot);
      if (!root) {
        failedInputs++;
        diagnostics.push(diagnostic("INSTALL_PATH_INVALID", "Unsupported installation root."));
        return;
      }
      const id = installationKey(product3.id, root);
      const previous = candidates.get(id);
      if (previous) {
        if (!containerHint) previous.containerHint = false;
        if (origin === "hklm") previous.systemRegistered = true;
        if (manual) {
          previous.manual = manual;
          previous.origin = "manual";
        } else if (!previous.manual && origin === "hklm") previous.origin = origin;
        return;
      }
      if (candidates.size >= limit) {
        limited = true;
        return;
      }
      candidates.set(id, { product: product3, root, origin, systemRegistered: origin === "hklm", containerHint, ...manual ? { manual } : {} });
    };
    for (const manual of this.settings.manualInstallations.slice(0, limit)) {
      const product3 = productById(manual.productId);
      if (product3) add(product3, manual.installRoot, "manual", manual);
      else {
        failedInputs++;
        diagnostics.push(diagnostic("INSTALL_PRODUCT_UNKNOWN", "Unknown manual installation product."));
      }
    }
    if (this.settings.manualInstallations.length > limit) limited = true;
    const registrations = await this.io.registrations(signal);
    if (!registrations.ok) {
      failedInputs++;
      diagnostics.push(diagnostic(registrations.error.code, "Installation registry unavailable; scanning standard roots."));
    } else {
      successfulInputs += registrations.value.successfulViews;
      failedInputs += registrations.value.failedViews;
      if (registrations.value.truncated || registrations.value.incomplete) {
        limited = true;
        diagnostics.push(diagnostic("REGISTRY_PARTIAL", "Registry scan incomplete or limited."));
      }
      for (const row of registrations.value.entries) {
        const p = installProduct(row.displayName);
        if (p) add(p, row.installRoot, row.scope);
      }
    }
    const programRoots = [];
    const checkedProgramRoots = [];
    let visited = 0;
    const list = async (base) => {
      if (signal.aborted) return [];
      const remaining = limit - visited;
      if (remaining <= 0) {
        limited = true;
        return [];
      }
      const result = await this.io.listDirectories(base, remaining, signal);
      if (!result.ok) {
        if (result.error.code === "PATH_MISSING") successfulInputs++;
        else {
          failedInputs++;
          pathFailure(diagnostics, result.error.code, "Installation scan root unavailable.");
        }
        return [];
      }
      successfulInputs++;
      visited += result.value.names.length;
      if (result.value.truncated) limited = true;
      return [...result.value.names].sort((a, b) => a.localeCompare(b));
    };
    const direct = async (base, origin) => {
      for (const name of await list(base)) {
        const product3 = origin === "toolbox" ? toolboxProduct(name) : installProduct(name);
        if (product3) add(product3, child(base, name), origin);
      }
    };
    if (this.knownRoots.ok) {
      for (const p of this.knownRoots.value.programFiles) {
        const path = this.io.normalizeLocalPath(p);
        if (!path) {
          failedInputs++;
          diagnostics.push(diagnostic("ROOT_UNKNOWN", "System installation root unavailable."));
          continue;
        }
        if (!programRoots.includes(path)) programRoots.push(path);
      }
      const local = this.io.normalizeLocalPath(this.knownRoots.value.local);
      if (local) await direct(child(local, "Programs"), "toolbox");
      else {
        failedInputs++;
        diagnostics.push(diagnostic("ROOT_UNKNOWN", "User installation root unavailable."));
      }
      if (!programRoots.length) {
        failedInputs++;
        diagnostics.push(diagnostic("ROOT_UNKNOWN", "System installation roots unavailable."));
      }
      for (const base of programRoots) {
        const checked = await this.io.check(base, "directory", signal);
        if (checked.availability === "exists") checkedProgramRoots.push(checked);
        else if (checked.availability !== "missing") {
          failedInputs++;
          diagnostics.push(diagnostic(checked.reason, "System installation root identity unavailable."));
        }
        await direct(child(base, "JetBrains"), "standard");
        await direct(child(base, "Android"), "standard");
      }
      if (local) {
        const legacy = child(local, "JetBrains", "Toolbox", "apps");
        for (const name of await list(legacy)) {
          const product3 = toolboxProduct(name);
          if (!product3) continue;
          const productRoot = child(legacy, name);
          add(product3, productRoot, "toolbox", void 0, true);
          for (const branch of await list(productRoot)) {
            const branchRoot = child(productRoot, branch);
            if (/^\d{2,4}\.\d+/.test(branch)) add(product3, branchRoot, "toolbox");
            else if (/^ch-\d+$/i.test(branch)) {
              for (const build of await list(branchRoot)) if (/^\d{2,4}\.\d+/.test(build)) add(product3, child(branchRoot, build), "toolbox");
            }
          }
        }
      }
    } else {
      failedInputs++;
      diagnostics.push(diagnostic(this.knownRoots.error.code, "Known installation roots unavailable."));
    }
    if (limited) diagnostics.push(diagnostic("INSTALL_SCAN_LIMIT", "Installation candidate or directory scan limit reached."));
    const validated = await mapBounded([...candidates.values()], signal, async (candidate) => {
      try {
        const result = await this.validate(candidate, checkedProgramRoots, signal);
        return result;
      } catch {
        return { installation: this.invalid(candidate), diagnostics: [diagnostic("INSTALL_VALIDATION_FAILED", "Installation candidate could not be validated.")], accessible: false };
      }
    });
    const byIdentity = /* @__PURE__ */ new Map();
    const invalid2 = [];
    const rank = (item) => (item.validationStatus === "verified" ? 10 : 0) + (item.discoverySource === "manual" ? 3 : item.discoverySource === "hklm" ? 2 : item.discoverySource === "hkcu" ? 1 : 0);
    for (const item of validated) {
      diagnostics.push(...item.diagnostics);
      if (item.accessible) successfulInputs++;
      else failedInputs++;
      const installation = item.installation;
      if (!installation) continue;
      if (installation.validationStatus === "invalid" || !installation.rootIdentity || !installation.launcherIdentity) {
        invalid2.push(installation);
        continue;
      }
      const identity2 = installation.productId + ":" + installation.rootIdentity + ":" + installation.launcherIdentity;
      const previous = byIdentity.get(identity2);
      if (!previous || rank(installation) > rank(previous) || rank(installation) === rank(previous) && installation.id < previous.id) byIdentity.set(identity2, installation);
    }
    const installations = [...byIdentity.values(), ...invalid2];
    const status = signal.aborted ? "cancelled" : !successfulInputs ? "failed" : failedInputs || limited ? "partial" : "complete";
    if (status === "failed") diagnostics.push(diagnostic("INSTALL_DISCOVERY_FAILED", "No installation discovery input completed."));
    return { ok: true, value: { installations, diagnostics, status, successfulInputs, failedInputs } };
  }
  /** Re-establish the exact candidate's current authorization without scanning unrelated roots. */
  async revalidateInstallation(selected, signal) {
    const reject = (code, message) => ({ ok: false, error: { code, message } });
    const product3 = productById(selected.productId), root = this.io.normalizeLocalPath(selected.installRoot);
    if (!product3 || !root || root !== selected.installRoot || signal.aborted) return reject("INSTALLATION_UNAVAILABLE", "Installation unavailable.");
    const manual = this.settings.manualInstallations.find((i) => i.productId === product3.id && this.io.normalizeLocalPath(i.installRoot) === root);
    const systemRoots = [];
    let registered = false;
    if (!manual) {
      if (!this.knownRoots.ok) return reject("INSTALLATION_UNAVAILABLE", "System installation roots unavailable.");
      const registrations = await this.io.registrations(signal);
      if (!registrations.ok) return registrations;
      registered = registrations.value.entries.some((row) => row.scope === "hklm" && installProduct(row.displayName)?.id === product3.id && this.io.normalizeLocalPath(row.installRoot) === root);
      if (!registered) return reject("INSTALLATION_UNAVAILABLE", "Current system registration not found.");
      for (const value of this.knownRoots.value.programFiles) {
        const normalized = this.io.normalizeLocalPath(value);
        if (!normalized || !isWithin(normalized, root)) continue;
        const checked = await this.io.check(normalized, "directory", signal);
        if (checked.availability === "exists") systemRoots.push(checked);
      }
    }
    if (signal.aborted) return reject("CANCELLED", "Installation verification cancelled.");
    const validated = await this.validate({ product: product3, root, origin: manual ? "manual" : "hklm", systemRegistered: registered, ...manual ? { manual } : {} }, systemRoots, signal);
    const installation = validated.installation;
    if (!installation || installation.validationStatus !== "verified" || installation.rootIdentity !== selected.rootIdentity || installation.launcherIdentity !== selected.launcherIdentity || installation.launcherPath !== selected.launcherPath) return reject("INSTALL_RECONFIRM_REQUIRED", "Current installation no longer matches the authorized candidate.");
    if (!manual) {
      const inspect = await this.io.inspectInstallation(root, product3.launcherRelativePaths[0], signal);
      if (!inspect.ok) return inspect;
      if (inspect.value.rootIdentity !== installation.rootIdentity || inspect.value.launcherIdentity !== installation.launcherIdentity) return reject("INSTALL_RECONFIRM_REQUIRED", "Installation identity changed.");
      const systemRoot = systemRoots.find((r) => key(r.volumeDevice) === key(inspect.value.volumeDevice) && inspect.value.ancestors.includes(r.identity));
      if (!systemRoot) return reject("INSTALL_RECONFIRM_REQUIRED", "System installation root identity changed.");
      return { ok: true, value: { installation, launcherRelative: product3.launcherRelativePaths[0], productCodes: product3.codes, systemRoot: { identity: systemRoot.identity, volumeDevice: systemRoot.volumeDevice } } };
    }
    return { ok: true, value: { installation, launcherRelative: product3.launcherRelativePaths[0], productCodes: product3.codes } };
  }
  /** Inspect an explicitly chosen root before confirmation; never grants trust.
   *  CH04 may display this result and persist the verified triple only after user confirmation. */
  async inspectManualInstallation(productId, rawRoot, signal) {
    const product3 = productById(productId);
    const root = this.io.normalizeLocalPath(rawRoot);
    if (!product3 || !root) return { ok: false, error: { code: "INSTALL_PATH_INVALID", message: "Unsupported manual installation root or product." } };
    if (signal.aborted) return { ok: false, error: { code: "CANCELLED", message: "Installation inspection cancelled." } };
    try {
      const checked = await this.validate({ product: product3, root, origin: "manual", systemRegistered: false }, [], signal);
      if (signal.aborted) return { ok: false, error: { code: "CANCELLED", message: "Installation inspection cancelled." } };
      if (!checked.installation) return { ok: false, error: { code: "INSTALL_VALIDATION_FAILED", message: "Installation unavailable." } };
      return { ok: true, value: { installation: checked.installation, diagnostics: checked.diagnostics } };
    } catch {
      return { ok: false, error: { code: "INSTALL_VALIDATION_FAILED", message: "Installation unavailable." } };
    }
  }
  invalid(candidate) {
    const launcherPath = child(candidate.root, candidate.product.launcherRelativePaths[0]);
    return { id: installationKey(candidate.product.id, candidate.root), productId: candidate.product.id, version: "unknown", installRoot: candidate.root, launcherPath, discoverySource: candidate.origin, validationStatus: "invalid" };
  }
  async validate(candidate, programRoots, signal) {
    const diagnostics = [];
    const base = this.invalid(candidate);
    const launcher = this.io.normalizeLocalPath(base.launcherPath);
    if (!launcher || !isWithin(candidate.root, launcher)) return { installation: base, diagnostics: [diagnostic("INSTALL_LAUNCHER_INVALID", "Launcher mapping invalid.")], accessible: false };
    const inspected = await this.io.inspectInstallation(candidate.root, candidate.product.launcherRelativePaths[0], signal);
    if (!inspected.ok) {
      if (inspected.error.code === "PATH_MISSING" && candidate.containerHint && !candidate.manual && !candidate.systemRegistered && candidate.origin !== "hkcu") return { diagnostics, accessible: true };
      diagnostics.push(diagnostic(inspected.error.code, "Installation metadata or launcher unavailable."));
      return { installation: base, diagnostics, accessible: inspected.error.code === "PATH_MISSING" };
    }
    let data;
    try {
      data = JSON.parse(inspected.value.metadata);
    } catch {
      return { installation: base, diagnostics: [diagnostic("INSTALL_METADATA_INVALID", "Invalid installation metadata.")], accessible: true };
    }
    if (!data || typeof data !== "object" || !("productCode" in data) || productByCode(data.productCode)?.id !== candidate.product.id) {
      return { installation: base, diagnostics: [diagnostic("INSTALL_PRODUCT_MISMATCH", "Installation product metadata does not match the candidate.")], accessible: true };
    }
    const version2 = parseVersion("version" in data ? data.version : void 0, "versionSuffix" in data ? data.versionSuffix ?? "" : "");
    const identity2 = { rootIdentity: inspected.value.rootIdentity, launcherIdentity: inspected.value.launcherIdentity };
    const manualLauncher = candidate.manual ? this.io.normalizeLocalPath(candidate.manual.launcherPath) : null;
    const manualVerified = !!candidate.manual && manualLauncher === launcher && candidate.manual.rootIdentity === identity2.rootIdentity && candidate.manual.launcherIdentity === identity2.launcherIdentity;
    const registeredVerified = candidate.systemRegistered && programRoots.some((root) => isWithin(root.path, candidate.root) && key(root.volumeDevice) === key(inspected.value.volumeDevice) && inspected.value.ancestors.includes(root.identity));
    if (candidate.manual && manualLauncher !== launcher) return { installation: { ...base, version: version2, ...identity2 }, diagnostics: [diagnostic("INSTALL_CONFIRMATION_MISMATCH", "Saved installation confirmation does not match the allowed launcher.")], accessible: true };
    if (candidate.manual && !manualVerified) diagnostics.push(diagnostic("INSTALL_RECONFIRM_REQUIRED", "Installation object identity changed or has not been confirmed."));
    const validationStatus = candidate.manual ? manualVerified ? "verified" : "needsConfirmation" : registeredVerified ? "verified" : "needsConfirmation";
    return { installation: { ...base, version: version2, launcherPath: launcher, ...identity2, validationStatus }, diagnostics, accessible: true };
  }
};

// src/providers/jetbrains/history.ts
var import_saxes = __toESM(require_saxes());
var XmlRejected = class extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
};
var at = (stack, ...parts) => stack.length === parts.length && parts.every((v, i) => stack[i] === v);
var time = (value) => {
  if (!value || !/^\d+$/.test(value)) return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
};
var isHidden = (value) => value?.toLowerCase() === "true";
function decodeHistory(xml, source, home, io2) {
  if (xml.length > DISCOVERY_LIMITS.xmlBytes || new TextEncoder().encode(xml).byteLength > DISCOVERY_LIMITS.xmlBytes) return failure("XML_TOO_LARGE", "History XML exceeds the byte limit.");
  const projects = [];
  const stack = [];
  let manager = false, inManager = false, inInfo = false, inMap = false;
  let sawInfo = false, sawMap = false, total = 0, malformed = 0, hidden = 0, unknownPaths = 0, missingTime = 0, missingOpen = 0;
  let entry;
  const parser = new import_saxes.SaxesParser({ xmlns: false });
  const closeEntry = () => {
    const row = entry;
    entry = void 0;
    if (!row) return;
    if (row.invalid || !row.key || !row.key.trim()) {
      malformed++;
      return;
    }
    if (row.hidden || isHidden(row.options.get("hidden")) || isHidden(row.options.get("isHidden"))) {
      hidden++;
      return;
    }
    const rawPath = row.key;
    let expanded = rawPath;
    if (/^\$USER_HOME\$(?:[\\/]|$)/.test(expanded)) expanded = home + expanded.slice("$USER_HOME$".length);
    if (/\$[^$]+\$/.test(expanded) || /^[a-z][a-z0-9+.-]*:/i.test(expanded) && !/^[a-z]:[\\/]/i.test(expanded)) {
      malformed++;
      return;
    }
    const normalized = io2.normalizeLocalPath(expanded);
    if (normalized === null) unknownPaths++;
    const openedAt = time(row.options.get("projectOpenTimestamp"));
    const activatedAt = time(row.options.get("activationTimestamp"));
    if (openedAt === null) missingOpen++;
    if (openedAt === null && activatedAt === null) missingTime++;
    const displayName = row.options.get("displayName")?.trim();
    projects.push({
      rawPath,
      sourceId: source.id,
      openedAt,
      activatedAt,
      ...displayName ? { displayName } : {},
      ...normalized === null ? { pathIssue: "UNSUPPORTED_LOCAL_PATH" } : { normalizedPath: normalized }
    });
  };
  try {
    parser.on("doctype", () => {
      throw new XmlRejected("XML_DTD");
    });
    parser.on("error", () => {
      throw new XmlRejected("XML_INVALID");
    });
    parser.on("text", (text2) => {
      if (text2.length > DISCOVERY_LIMITS.xmlText) throw new XmlRejected("XML_TEXT_LIMIT");
    });
    parser.on("cdata", (text2) => {
      if (text2.length > DISCOVERY_LIMITS.xmlText) throw new XmlRejected("XML_TEXT_LIMIT");
    });
    parser.on("comment", (text2) => {
      if (text2.length > DISCOVERY_LIMITS.xmlText) throw new XmlRejected("XML_TEXT_LIMIT");
    });
    parser.on("processinginstruction", (value) => {
      if (value.target.length + value.body.length > DISCOVERY_LIMITS.xmlText) throw new XmlRejected("XML_TEXT_LIMIT");
    });
    parser.on("opentag", (tag) => {
      stack.push(tag.name);
      if (stack.length > DISCOVERY_LIMITS.xmlDepth) throw new XmlRejected("XML_DEPTH_LIMIT");
      const attrs = tag.attributes;
      if (tag.name.length > DISCOVERY_LIMITS.xmlText || Object.entries(attrs).some(([name, value]) => name.length > DISCOVERY_LIMITS.xmlText || value.length > DISCOVERY_LIMITS.xmlText)) throw new XmlRejected("XML_TEXT_LIMIT");
      if (at(stack, "application", "component") && attrs.name === "RecentProjectsManager") {
        if (manager) throw new XmlRejected("XML_STRUCTURE");
        manager = inManager = true;
      } else if (inManager && at(stack, "application", "component", "option") && attrs.name === "additionalInfo") {
        if (sawInfo) throw new XmlRejected("XML_STRUCTURE");
        sawInfo = inInfo = true;
      } else if (inInfo && at(stack, "application", "component", "option", "map")) {
        if (sawMap) throw new XmlRejected("XML_STRUCTURE");
        sawMap = inMap = true;
      } else if (inMap && at(stack, "application", "component", "option", "map", "entry")) {
        if (++total > DISCOVERY_LIMITS.entries) throw new XmlRejected("XML_ENTRY_LIMIT");
        entry = { ...attrs.key === void 0 ? {} : { key: attrs.key }, hidden: isHidden(attrs.hidden) || isHidden(attrs.isHidden), options: /* @__PURE__ */ new Map(), seen: /* @__PURE__ */ new Set(), invalid: false };
      } else if (entry && at(stack, "application", "component", "option", "map", "entry", "value", "RecentProjectMetaInfo")) {
        entry.hidden ||= isHidden(attrs.hidden) || isHidden(attrs.isHidden);
      } else if (entry && at(stack, "application", "component", "option", "map", "entry", "value", "RecentProjectMetaInfo", "option")) {
        if (attrs.name && ["projectOpenTimestamp", "activationTimestamp", "displayName", "hidden", "isHidden"].includes(attrs.name)) {
          if (entry.seen.has(attrs.name)) entry.invalid = true;
          entry.seen.add(attrs.name);
          if (attrs.value !== void 0) entry.options.set(attrs.name, attrs.value);
        }
      }
    });
    parser.on("closetag", () => {
      if (inMap && at(stack, "application", "component", "option", "map", "entry")) closeEntry();
      if (at(stack, "application", "component", "option", "map")) inMap = false;
      if (at(stack, "application", "component", "option")) inInfo = false;
      if (at(stack, "application", "component")) inManager = false;
      stack.pop();
    });
    parser.write(xml).close();
    if (!manager || sawInfo && !sawMap) throw new XmlRejected("XML_STRUCTURE");
  } catch (error) {
    return failure(error instanceof XmlRejected ? error.code : "XML_INVALID", "History XML rejected; other sources are unaffected.");
  }
  const diagnostics = [];
  for (const [code, message, count] of [
    ["HISTORY_BAD_ENTRY", "Skipped malformed history entries.", malformed],
    ["HISTORY_HIDDEN", "Skipped hidden history entries.", hidden],
    ["HISTORY_PATH_UNKNOWN", "History paths require local-path validation.", unknownPaths],
    ["HISTORY_OPEN_TIME_UNKNOWN", "Entries without a valid project open time.", missingOpen],
    ["HISTORY_TIME_UNKNOWN", "Entries without a valid activity time.", missingTime]
  ]) if (count) diagnostics.push(diagnostic(code, message, count));
  return { ok: true, value: { projects, diagnostics } };
}
var JetBrainsHistoryReader = class {
  constructor(io2, home) {
    this.io = io2;
    this.home = home;
  }
  async read(source, signal, byteLimit = DISCOVERY_LIMITS.xmlBytes) {
    if (signal.aborted) return failure("CANCELLED", "History read cancelled.");
    try {
      const text2 = await this.io.readUtf8(source.xmlPath, Math.min(byteLimit, DISCOVERY_LIMITS.xmlBytes), signal);
      if (!text2.ok) return text2;
      if (signal.aborted) return failure("CANCELLED", "History read cancelled.");
      const decoded = decodeHistory(text2.value, source, this.home, this.io);
      return decoded.ok ? { ok: true, value: { ...decoded.value, inputBytes: Math.min(byteLimit, new TextEncoder().encode(text2.value).length + 3) } } : decoded;
    } catch {
      return failure("HISTORY_READ_FAILED", "History source unavailable.");
    }
  }
};

// src/host/utools/application-scan.ts
var JetBrainsApplicationScanner = class {
  constructor(io2, budget) {
    this.io = io2;
    this.budget = budget;
    if (!Number.isSafeInteger(budget.maxReadBytes) || budget.maxReadBytes < 1 || budget.maxReadBytes > DISCOVERY_LIMITS.candidates * DISCOVERY_LIMITS.xmlBytes || !Number.isSafeInteger(budget.maxRecords) || budget.maxRecords < 1 || budget.maxRecords > DISCOVERY_LIMITS.candidates * DISCOVERY_LIMITS.entries) throw new Error("Invalid scan budget");
  }
  async scan(settings, signal, observer) {
    const roots = await this.io.roots(signal);
    const discovery = new JetBrainsDiscovery(this.io, settings, roots);
    const reader = new JetBrainsHistoryReader(this.io, roots.ok ? roots.value.home : "");
    const installationTask = discovery.discover(signal).catch(() => failure("INSTALL_DISCOVERY_FAILED", "Installation discovery failed.")).then((result) => {
      if (!signal.aborted) observer.installations(result);
      return result;
    });
    const sourceTask = async () => {
      const enumerated = await discovery.discoverSources(signal);
      if (!signal.aborted) observer.enumerated(enumerated);
      let callbackFailures = 0, healthy = 0, failed = 0;
      let remainingBytes = this.budget.maxReadBytes, remainingRecords = this.budget.maxRecords, inFlight = 0;
      const waiters = /* @__PURE__ */ new Set();
      const wake = () => {
        for (const w of waiters) w();
        waiters.clear();
      };
      const outcomes = await mapBounded(enumerated.sources.filter((s) => s.enabled), signal, async (source) => {
        while (!signal.aborted && remainingRecords > 0 && remainingBytes < DISCOVERY_LIMITS.xmlBytes && inFlight > 0) await new Promise((resolve) => waiters.add(resolve));
        if (signal.aborted) return { source, absent: false };
        const reserved = Math.min(remainingBytes, DISCOVERY_LIMITS.xmlBytes);
        let result;
        if (reserved <= 0 || remainingRecords <= 0) result = failure("SCAN_BUDGET_EXHAUSTED", "Scan budget exhausted; source omitted.");
        else {
          remainingBytes -= reserved;
          inFlight++;
          try {
            result = await reader.read(source, signal, reserved);
          } catch {
            result = failure("HISTORY_READ_FAILED", "History source unavailable.");
          }
          if (result.ok) {
            remainingBytes += Math.max(0, reserved - (result.value.inputBytes ?? reserved));
            if (result.value.projects.length > remainingRecords) result = failure("SCAN_RECORD_LIMIT", "Scan record budget exceeded; source omitted.");
            else remainingRecords -= result.value.projects.length;
          } else if (result.error.code === "PATH_MISSING") remainingBytes += reserved;
          else if (reserved < DISCOVERY_LIMITS.xmlBytes && result.error.code === "FILE_TOO_LARGE") result = failure("SCAN_BYTE_LIMIT", "Scan byte budget exceeded; source omitted.");
          inFlight--;
          wake();
        }
        if (signal.aborted) return { source, absent: false };
        const absent = source.origin === "auto" && !result.ok && result.error.code === "PATH_MISSING";
        if (!absent) {
          if (result.ok) healthy++;
          else failed++;
        }
        try {
          observer.source(source, result);
        } catch {
          callbackFailures++;
        }
        return { source, absent, ...!absent && !result.ok ? { error: result.error.code } : {} };
      });
      const diagnostics = [...enumerated.diagnostics];
      for (const outcome of outcomes) if (outcome.error) diagnostics.push({ ...diagnostic(outcome.error, "History source unavailable."), sourceId: outcome.source.id });
      if (callbackFailures) diagnostics.push(diagnostic("SOURCE_CALLBACK_FAILED", "Source consumer failed.", callbackFailures));
      const status = signal.aborted ? "cancelled" : !healthy && (failed > 0 || enumerated.status === "failed") ? "failed" : failed > 0 || callbackFailures > 0 || enumerated.status !== "complete" ? "partial" : "complete";
      return { sources: [...enumerated.sources.filter((s) => !s.enabled), ...outcomes.filter((o) => !o.absent).map((o) => o.source)], diagnostics, status, complete: status === "complete" };
    };
    const [sources, installations] = await Promise.all([
      sourceTask().catch(() => ({ sources: [], diagnostics: [diagnostic("SOURCE_DISCOVERY_FAILED", "History discovery failed.")], status: signal.aborted ? "cancelled" : "failed", complete: false })),
      installationTask.catch(() => failure("INSTALL_DISCOVERY_FAILED", "Installation consumer failed."))
    ]);
    return { sources, installations, cancelled: signal.aborted };
  }
};

// src/host/utools/application.ts
var io = new WindowsDiscoveryIO();
var requestNativeConsent = (request, signal) => io.consent(request, signal);
function createIdeHub(pluginLocalDataPath, budget, enableLaunch = false) {
  const scanner = new JetBrainsApplicationScanner(io, budget);
  const store = new LocalSettingsStore(io.settingsFile(pluginLocalDataPath));
  const launcher = new WindowsProjectLauncher(io, {
    async revalidate(installation, settings, signal) {
      const roots = await io.roots(signal);
      return new JetBrainsDiscovery(io, settings, roots).revalidateInstallation(installation, signal);
    }
  }, enableLaunch ? spawnVerifiedProcess : void 0);
  return new IdeHub(scanner, io, store, launcher, {
    async inspect(productId, root, signal) {
      const roots = await io.roots(signal);
      const inspected = await new JetBrainsDiscovery(io, defaultSettings(), roots).inspectManualInstallation(productId, root, signal);
      return inspected.ok ? { ok: true, value: inspected.value.installation } : inspected;
    }
  }, Object.fromEntries(PRODUCTS.map((p) => [p.id, p.displayName])), (value) => io.normalizeLocalPath(value));
}

// src/host/utools/preload.ts
var LAUNCH_ENABLED = false;
var SETTINGS_WRITE_ENABLED = false;
var SCAN_BUDGET = Object.freeze({ maxReadBytes: 64 * 1024 * 1024, maxRecords: 1e4 });
var host = window.utools;
var hub;
var lifecycle = { active: false, feature: "openProjects", session: 0, ready: false };
var subscriber;
var revision = 0;
var busy = false;
var previewSession = -1;
var previewToken = -1;
var trustedPreview;
var sessionController = new AbortController();
var chosenSources = /* @__PURE__ */ new Set();
var validId = (v) => typeof v === "string" && v.length > 0 && v.length <= 65536 && !/[\x00-\x1f]/.test(v);
var validNumber = (v) => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
var success = (value) => ({ ok: true, value });
var invalid = () => failure("INVALID_ARGUMENT", "Invalid request.");
var unavailable = () => failure("HOST_UNAVAILABLE", "Plugin is not active or initialized.");
var sourceKey2 = (productId, path) => productId + ":" + path.toLowerCase();
var exactSourceKey = (productId, path) => JSON.stringify([productId, path]);
function notify() {
  try {
    subscriber?.({ ...lifecycle });
  } catch {
  }
}
function readyHub() {
  return lifecycle.active && lifecycle.ready ? hub : void 0;
}
function safe(fn) {
  const h = readyHub();
  if (!h) return unavailable();
  try {
    return fn(h);
  } catch {
    return failure("HOST_OPERATION_FAILED", "Plugin operation failed.");
  }
}
async function action(fn, expectedRevision, mutates = false) {
  const h = readyHub();
  if (!h) return unavailable();
  if (busy) return failure("BUSY", "Another operation is in progress.");
  if (mutates && !SETTINGS_WRITE_ENABLED) return failure("SETTINGS_REVIEW_REQUIRED", "Settings writes are disabled pending review.");
  if (mutates && !validNumber(expectedRevision)) return invalid();
  if (expectedRevision !== void 0 && expectedRevision !== revision) return failure("STALE_SETTINGS", "Settings changed. Reload first.");
  const session = lifecycle.session;
  busy = true;
  try {
    const result = await fn(h, session);
    if (mutates && (result.ok || !result.ok && (result.error.code === "SETTINGS_CONFLICT" || result.error.code === "SETTINGS_SAVE_UNCERTAIN"))) {
      revision++;
      chosenSources.clear();
      previewSession = -1;
      previewToken = -1;
    }
    if (!lifecycle.active || lifecycle.session !== session) return failure("STALE_SELECTION", "Plugin session ended.");
    return result;
  } catch {
    return failure("HOST_OPERATION_FAILED", "Plugin operation failed.");
  } finally {
    busy = false;
  }
}
function pick(kind) {
  if (!host || !readyHub()) return unavailable();
  try {
    const paths = host.showOpenDialog(kind === "history" ? { title: "\u9009\u62E9 recentProjects.xml", properties: ["openFile"], filters: [{ name: "XML", extensions: ["xml"] }] } : { title: "\u9009\u62E9 IDE \u5B89\u88C5\u6839\u76EE\u5F55", properties: ["openDirectory"] });
    if (paths === void 0 || paths.length === 0) return success(null);
    if (!Array.isArray(paths) || paths.length !== 1 || typeof paths[0] !== "string") return invalid();
    const path = normalizeWindowsPath(paths[0]);
    if (!path || kind === "history" && !path.toLowerCase().endsWith("\\recentprojects.xml")) return failure("UNSUPPORTED_PATH", "Select a supported local path.");
    return success(path);
  } catch {
    return failure("DIALOG_FAILED", "File selection failed.");
  }
}
async function preview(h, session, productId, root) {
  previewSession = -1;
  previewToken = -1;
  const result = await h.previewInstallation(productId, root);
  if (result.ok && lifecycle.active && session === lifecycle.session) {
    previewSession = session;
    previewToken = result.value.token;
    trustedPreview = JSON.parse(JSON.stringify(result.value));
  }
  return result;
}
var bridge = {
  info: () => ({ marker: "CH04", node: process.versions.node, electron: process.versions.electron ?? "unknown", platform: process.platform, arch: process.arch, launchEnabled: LAUNCH_ENABLED, settingsWriteEnabled: SETTINGS_WRITE_ENABLED }),
  lifecycle: () => ({ ...lifecycle }),
  subscribe: (listener) => {
    if (typeof listener === "function") {
      subscriber = listener;
      notify();
    }
  },
  products: () => PRODUCTS.map((p) => ({ id: p.id, name: p.displayName })),
  search: (query, filters) => safe((h) => {
    if (typeof query !== "string" || query.length > 2048 || !filters || typeof filters !== "object" || Array.isArray(filters) || Object.keys(filters).some((k) => k !== "hideMissing" && k !== "productId") || filters.hideMissing !== void 0 && typeof filters.hideMissing !== "boolean" || filters.productId !== void 0 && (typeof filters.productId !== "string" || !productById(filters.productId))) return invalid();
    return success(h.search(query, { ...filters.hideMissing === void 0 ? {} : { hideMissing: filters.hideMissing }, ...filters.productId === void 0 ? {} : { productId: filters.productId } }));
  }),
  listSources: () => safe((h) => success(h.listSources())),
  listInstallations: () => safe((h) => success(h.listInstallations())),
  listSnapshotInstallations: (generation) => safe((h) => validNumber(generation) ? success(h.listSnapshotInstallations(generation)) : invalid()),
  getSettings: () => safe((h) => {
    const settings = h.getSettings();
    return success({ ...settings, writable: SETTINGS_WRITE_ENABLED && settings.writable, resettable: SETTINGS_WRITE_ENABLED && settings.resettable, revision });
  }),
  refresh: async () => {
    const h = readyHub();
    if (!h) return unavailable();
    if (busy) return failure("BUSY", "Another operation is in progress.");
    try {
      await h.refresh();
      return success(true);
    } catch {
      return failure("REFRESH_FAILED", "Refresh failed.");
    }
  },
  chooseHistory: (productId) => safe(() => {
    if (busy || typeof productId !== "string" || !productById(productId)) return invalid();
    const session = lifecycle.session, selected = pick("history");
    if (!selected.ok || selected.value === null) return selected.ok ? success(null) : selected;
    if (!lifecycle.active || session !== lifecycle.session) return failure("STALE_SELECTION", "Plugin session ended.");
    const id = sourceKey2(productId, selected.value);
    const selectedKey = exactSourceKey(productId, selected.value);
    if (chosenSources.size >= 200 && !chosenSources.has(selectedKey)) return failure("SOURCE_LIMIT", "Too many pending selections.");
    chosenSources.add(selectedKey);
    const source = { id, productId, xmlPath: selected.value, version: "unknown", origin: "manual", enabled: true };
    return success(source);
  }),
  chooseInstallation: (productId) => action(async (h, session) => {
    if (typeof productId !== "string" || !productById(productId)) return invalid();
    const selected = pick("installation");
    if (!selected.ok || selected.value === null) return selected.ok ? success(null) : selected;
    if (!lifecycle.active || lifecycle.session !== session) return failure("STALE_SELECTION", "Plugin session ended.");
    return preview(h, session, productId, selected.value);
  }),
  previewCandidate: (id) => action(async (h, session) => {
    if (!validId(id)) return invalid();
    const i = h.listInstallations().find((item) => item.id === id && item.validationStatus !== "invalid");
    if (!i) return failure("INSTALLATION_UNAVAILABLE", "Installation not found.");
    return preview(h, session, i.productId, i.installRoot);
  }),
  confirmInstallation: (token, confirmed, base) => action(async (h, session) => {
    if (!validNumber(token) || confirmed !== true || !validNumber(base) || previewSession !== session || previewToken !== token) return invalid();
    const selected = trustedPreview;
    trustedPreview = void 0;
    previewSession = -1;
    previewToken = -1;
    if (!selected || selected.token !== token) return invalid();
    const signal = sessionController.signal;
    const answer = await requestNativeConsent({ kind: "installation", product: selected.installation.productId, root: selected.installation.installRoot, launcher: selected.installation.launcherPath }, signal);
    if (!answer.ok) {
      h.cancelInstallationPreview();
      return answer;
    }
    if (signal.aborted || !lifecycle.active || session !== lifecycle.session || revision !== base) {
      h.cancelInstallationPreview();
      return failure("STALE_SELECTION", "Confirmation expired.");
    }
    return h.confirmInstallation(token, true);
  }, base, true),
  updateSettings: (payload, base) => action(async (h) => {
    if (typeof payload !== "string" || payload.length > SETTINGS_MAX_BYTES || !validNumber(base)) return invalid();
    const decoded = decodeSettingsText(payload);
    if (!decoded.ok) return decoded;
    const known = new Set([...h.getSettings().settings.manualSources, ...h.listSources().map((x) => x.source)].map((s) => exactSourceKey(s.productId, s.xmlPath)));
    for (const source of decoded.value.manualSources) {
      const path = normalizeWindowsPath(source.xmlPath);
      if (!path || !productById(source.productId) || !path.toLowerCase().endsWith("\\recentprojects.xml")) return invalid();
      const id = exactSourceKey(source.productId, path);
      if (!known.has(id) && !chosenSources.has(id)) return failure("SOURCE_SELECTION_REQUIRED", "Choose the history file using the dialog.");
    }
    return h.updateSettings(decoded.value);
  }, base, true),
  resetSettings: (confirmed, base) => action(async (h, session) => {
    if (confirmed !== true || !validNumber(base)) return invalid();
    const signal = sessionController.signal, answer = await requestNativeConsent({ kind: "reset" }, signal);
    if (!answer.ok) return answer;
    if (signal.aborted || !lifecycle.active || session !== lifecycle.session || revision !== base) return failure("STALE_SELECTION", "Confirmation expired.");
    return h.resetSettings(true);
  }, base, true),
  launch: (generation, projectId, installationId) => action(async (h) => {
    if (!validNumber(generation) || !validId(projectId) || installationId !== void 0 && !validId(installationId)) return invalid();
    if (!LAUNCH_ENABLED) return failure("LAUNCH_REVIEW_REQUIRED", "Real IDE launch is disabled in this engineering build pending review.");
    return h.launch(generation, projectId, installationId);
  }),
  exit: () => safe(() => {
    if (!host) return unavailable();
    host.outPlugin(false);
    return success(true);
  })
};
Object.defineProperty(window, "ideHub", { value: Object.freeze(bridge), writable: false, configurable: false });
async function enter(code) {
  if (code !== "openProjects" && code !== "manageSources") return;
  const session = lifecycle.session + 1;
  sessionController.abort();
  sessionController = new AbortController();
  trustedPreview = void 0;
  hub?.suspend();
  lifecycle = { active: true, feature: code, session, ready: false };
  previewSession = -1;
  previewToken = -1;
  chosenSources.clear();
  notify();
  try {
    if (!host) throw Error();
    hub ??= createIdeHub(host.getPluginLocalDataPath(), SCAN_BUDGET, LAUNCH_ENABLED);
    const h = hub;
    await h.initialize();
    await h.recoverSettings();
    if (!lifecycle.active || lifecycle.session !== session) return;
    h.resume();
    lifecycle = { ...lifecycle, ready: true };
    const refresh = h.refresh();
    notify();
    void refresh.catch(() => {
      if (lifecycle.session === session && lifecycle.active) {
        lifecycle = { ...lifecycle, error: "REFRESH_FAILED" };
        notify();
      }
    });
  } catch {
    if (lifecycle.session === session) {
      lifecycle = { ...lifecycle, ready: false, error: "HOST_INITIALIZATION_FAILED" };
      notify();
    }
  }
}
try {
  if (!host) throw Error();
  host.onPluginEnter((event) => {
    void enter(event?.code);
  });
  host.onPluginOut(() => {
    sessionController.abort();
    trustedPreview = void 0;
    lifecycle = { ...lifecycle, active: false, ready: false, session: lifecycle.session + 1 };
    previewSession = -1;
    previewToken = -1;
    chosenSources.clear();
    hub?.suspend();
    notify();
  });
} catch {
  lifecycle = { ...lifecycle, error: "HOST_UNAVAILABLE" };
  notify();
}
