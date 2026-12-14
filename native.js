(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // node_modules/@capacitor/core/dist/index.js
  var ExceptionCode, CapacitorException, getPlatformId, createCapacitor, initCapacitorGlobal, Capacitor, registerPlugin, WebPlugin, encode, decode, CapacitorCookiesPluginWeb, CapacitorCookies, readBlobAsBase64, normalizeHttpHeaders, buildUrlParams, buildRequestInit, CapacitorHttpPluginWeb, CapacitorHttp, SystemBarsStyle, SystemBarType, SystemBarsPluginWeb, SystemBars;
  var init_dist = __esm({
    "node_modules/@capacitor/core/dist/index.js"() {
      (function(ExceptionCode2) {
        ExceptionCode2["Unimplemented"] = "UNIMPLEMENTED";
        ExceptionCode2["Unavailable"] = "UNAVAILABLE";
      })(ExceptionCode || (ExceptionCode = {}));
      CapacitorException = class extends Error {
        constructor(message, code, data) {
          super(message);
          this.message = message;
          this.code = code;
          this.data = data;
        }
      };
      getPlatformId = (win) => {
        var _a, _b;
        if (win === null || win === void 0 ? void 0 : win.androidBridge) {
          return "android";
        } else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
          return "ios";
        } else {
          return "web";
        }
      };
      createCapacitor = (win) => {
        const capCustomPlatform = win.CapacitorCustomPlatform || null;
        const cap = win.Capacitor || {};
        const Plugins = cap.Plugins = cap.Plugins || {};
        const getPlatform = () => {
          return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
        };
        const isNativePlatform = () => getPlatform() !== "web";
        const isPluginAvailable = (pluginName) => {
          const plugin = registeredPlugins.get(pluginName);
          if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
            return true;
          }
          if (getPluginHeader(pluginName)) {
            return true;
          }
          return false;
        };
        const getPluginHeader = (pluginName) => {
          var _a;
          return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
        };
        const handleError = (err) => win.console.error(err);
        const registeredPlugins = /* @__PURE__ */ new Map();
        const registerPlugin2 = (pluginName, jsImplementations = {}) => {
          const registeredPlugin = registeredPlugins.get(pluginName);
          if (registeredPlugin) {
            console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
            return registeredPlugin.proxy;
          }
          const platform = getPlatform();
          const pluginHeader = getPluginHeader(pluginName);
          let jsImplementation;
          const loadPluginImplementation = async () => {
            if (!jsImplementation && platform in jsImplementations) {
              jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
            } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
              jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
            }
            return jsImplementation;
          };
          const createPluginMethod = (impl, prop) => {
            var _a, _b;
            if (pluginHeader) {
              const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
              if (methodHeader) {
                if (methodHeader.rtype === "promise") {
                  return (options) => cap.nativePromise(pluginName, prop.toString(), options);
                } else {
                  return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
                }
              } else if (impl) {
                return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
              }
            } else if (impl) {
              return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
            } else {
              throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
            }
          };
          const createPluginMethodWrapper = (prop) => {
            let remove;
            const wrapper = (...args) => {
              const p = loadPluginImplementation().then((impl) => {
                const fn = createPluginMethod(impl, prop);
                if (fn) {
                  const p2 = fn(...args);
                  remove = p2 === null || p2 === void 0 ? void 0 : p2.remove;
                  return p2;
                } else {
                  throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
                }
              });
              if (prop === "addListener") {
                p.remove = async () => remove();
              }
              return p;
            };
            wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
            Object.defineProperty(wrapper, "name", {
              value: prop,
              writable: false,
              configurable: false
            });
            return wrapper;
          };
          const addListener = createPluginMethodWrapper("addListener");
          const removeListener = createPluginMethodWrapper("removeListener");
          const addListenerNative = (eventName, callback) => {
            const call2 = addListener({ eventName }, callback).then((callbackId) => callbackId);
            const remove = async () => {
              const callbackId = await call2;
              await removeListener({
                eventName,
                callbackId
              });
            };
            const p = new Promise((resolve2) => call2.then(() => resolve2({ remove })));
            p.remove = async () => {
              console.warn(`Using addListener() without 'await' is deprecated.`);
              await remove();
            };
            return p;
          };
          const proxy = new Proxy({}, {
            get(_, prop) {
              switch (prop) {
                // https://github.com/facebook/react/issues/20030
                case "$$typeof":
                  return void 0;
                case "toJSON":
                  return () => ({});
                case "addListener":
                  return pluginHeader ? addListenerNative : addListener;
                case "removeListener":
                  return removeListener;
                default:
                  return createPluginMethodWrapper(prop);
              }
            }
          });
          Plugins[pluginName] = proxy;
          registeredPlugins.set(pluginName, {
            name: pluginName,
            proxy,
            platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
          });
          return proxy;
        };
        if (!cap.convertFileSrc) {
          cap.convertFileSrc = (filePath) => filePath;
        }
        cap.getPlatform = getPlatform;
        cap.handleError = handleError;
        cap.isNativePlatform = isNativePlatform;
        cap.isPluginAvailable = isPluginAvailable;
        cap.registerPlugin = registerPlugin2;
        cap.Exception = CapacitorException;
        cap.DEBUG = !!cap.DEBUG;
        cap.isLoggingEnabled = !!cap.isLoggingEnabled;
        return cap;
      };
      initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
      Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
      registerPlugin = Capacitor.registerPlugin;
      WebPlugin = class {
        constructor() {
          this.listeners = {};
          this.retainedEventArguments = {};
          this.windowListeners = {};
        }
        addListener(eventName, listenerFunc) {
          let firstListener = false;
          const listeners = this.listeners[eventName];
          if (!listeners) {
            this.listeners[eventName] = [];
            firstListener = true;
          }
          this.listeners[eventName].push(listenerFunc);
          const windowListener = this.windowListeners[eventName];
          if (windowListener && !windowListener.registered) {
            this.addWindowListener(windowListener);
          }
          if (firstListener) {
            this.sendRetainedArgumentsForEvent(eventName);
          }
          const remove = async () => this.removeListener(eventName, listenerFunc);
          const p = Promise.resolve({ remove });
          return p;
        }
        async removeAllListeners() {
          this.listeners = {};
          for (const listener in this.windowListeners) {
            this.removeWindowListener(this.windowListeners[listener]);
          }
          this.windowListeners = {};
        }
        notifyListeners(eventName, data, retainUntilConsumed) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            if (retainUntilConsumed) {
              let args = this.retainedEventArguments[eventName];
              if (!args) {
                args = [];
              }
              args.push(data);
              this.retainedEventArguments[eventName] = args;
            }
            return;
          }
          listeners.forEach((listener) => listener(data));
        }
        hasListeners(eventName) {
          var _a;
          return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
        }
        registerWindowListener(windowEventName, pluginEventName) {
          this.windowListeners[pluginEventName] = {
            registered: false,
            windowEventName,
            pluginEventName,
            handler: (event) => {
              this.notifyListeners(pluginEventName, event);
            }
          };
        }
        unimplemented(msg = "not implemented") {
          return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
        }
        unavailable(msg = "not available") {
          return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
        }
        async removeListener(eventName, listenerFunc) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            return;
          }
          const index = listeners.indexOf(listenerFunc);
          if (index !== -1) {
            this.listeners[eventName].splice(index, 1);
          }
          if (!this.listeners[eventName].length) {
            this.removeWindowListener(this.windowListeners[eventName]);
          }
        }
        addWindowListener(handle) {
          window.addEventListener(handle.windowEventName, handle.handler);
          handle.registered = true;
        }
        removeWindowListener(handle) {
          if (!handle) {
            return;
          }
          window.removeEventListener(handle.windowEventName, handle.handler);
          handle.registered = false;
        }
        sendRetainedArgumentsForEvent(eventName) {
          const args = this.retainedEventArguments[eventName];
          if (!args) {
            return;
          }
          delete this.retainedEventArguments[eventName];
          args.forEach((arg) => {
            this.notifyListeners(eventName, arg);
          });
        }
      };
      encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
      decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
      CapacitorCookiesPluginWeb = class extends WebPlugin {
        async getCookies() {
          const cookies = document.cookie;
          const cookieMap = {};
          cookies.split(";").forEach((cookie) => {
            if (cookie.length <= 0)
              return;
            let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
            key = decode(key).trim();
            value = decode(value).trim();
            cookieMap[key] = value;
          });
          return cookieMap;
        }
        async setCookie(options) {
          try {
            const encodedKey = encode(options.key);
            const encodedValue = encode(options.value);
            const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
            const path = (options.path || "/").replace("path=", "");
            const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
            document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async deleteCookie(options) {
          try {
            document.cookie = `${options.key}=; Max-Age=0`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearCookies() {
          try {
            const cookies = document.cookie.split(";") || [];
            for (const cookie of cookies) {
              document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
            }
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearAllCookies() {
          try {
            await this.clearCookies();
          } catch (error) {
            return Promise.reject(error);
          }
        }
      };
      CapacitorCookies = registerPlugin("CapacitorCookies", {
        web: () => new CapacitorCookiesPluginWeb()
      });
      readBlobAsBase64 = async (blob) => new Promise((resolve2, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64String = reader.result;
          resolve2(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
      });
      normalizeHttpHeaders = (headers = {}) => {
        const originalKeys = Object.keys(headers);
        const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
        const normalized = loweredKeys.reduce((acc, key, index) => {
          acc[key] = headers[originalKeys[index]];
          return acc;
        }, {});
        return normalized;
      };
      buildUrlParams = (params, shouldEncode = true) => {
        if (!params)
          return null;
        const output = Object.entries(params).reduce((accumulator, entry) => {
          const [key, value] = entry;
          let encodedValue;
          let item;
          if (Array.isArray(value)) {
            item = "";
            value.forEach((str) => {
              encodedValue = shouldEncode ? encodeURIComponent(str) : str;
              item += `${key}=${encodedValue}&`;
            });
            item.slice(0, -1);
          } else {
            encodedValue = shouldEncode ? encodeURIComponent(value) : value;
            item = `${key}=${encodedValue}`;
          }
          return `${accumulator}&${item}`;
        }, "");
        return output.substr(1);
      };
      buildRequestInit = (options, extra2 = {}) => {
        const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra2);
        const headers = normalizeHttpHeaders(options.headers);
        const type = headers["content-type"] || "";
        if (typeof options.data === "string") {
          output.body = options.data;
        } else if (type.includes("application/x-www-form-urlencoded")) {
          const params = new URLSearchParams();
          for (const [key, value] of Object.entries(options.data || {})) {
            params.set(key, value);
          }
          output.body = params.toString();
        } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
          const form = new FormData();
          if (options.data instanceof FormData) {
            options.data.forEach((value, key) => {
              form.append(key, value);
            });
          } else {
            for (const key of Object.keys(options.data)) {
              form.append(key, options.data[key]);
            }
          }
          output.body = form;
          const headers2 = new Headers(output.headers);
          headers2.delete("content-type");
          output.headers = headers2;
        } else if (type.includes("application/json") || typeof options.data === "object") {
          output.body = JSON.stringify(options.data);
        }
        return output;
      };
      CapacitorHttpPluginWeb = class extends WebPlugin {
        /**
         * Perform an Http request given a set of options
         * @param options Options to build the HTTP request
         */
        async request(options) {
          const requestInit = buildRequestInit(options, options.webFetchExtra);
          const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
          const url = urlParams ? `${options.url}?${urlParams}` : options.url;
          const response = await fetch(url, requestInit);
          const contentType = response.headers.get("content-type") || "";
          let { responseType = "text" } = response.ok ? options : {};
          if (contentType.includes("application/json")) {
            responseType = "json";
          }
          let data;
          let blob;
          switch (responseType) {
            case "arraybuffer":
            case "blob":
              blob = await response.blob();
              data = await readBlobAsBase64(blob);
              break;
            case "json":
              data = await response.json();
              break;
            case "document":
            case "text":
            default:
              data = await response.text();
          }
          const headers = {};
          response.headers.forEach((value, key) => {
            headers[key] = value;
          });
          return {
            data,
            headers,
            status: response.status,
            url: response.url
          };
        }
        /**
         * Perform an Http GET request given a set of options
         * @param options Options to build the HTTP request
         */
        async get(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
        }
        /**
         * Perform an Http POST request given a set of options
         * @param options Options to build the HTTP request
         */
        async post(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
        }
        /**
         * Perform an Http PUT request given a set of options
         * @param options Options to build the HTTP request
         */
        async put(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
        }
        /**
         * Perform an Http PATCH request given a set of options
         * @param options Options to build the HTTP request
         */
        async patch(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
        }
        /**
         * Perform an Http DELETE request given a set of options
         * @param options Options to build the HTTP request
         */
        async delete(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
        }
      };
      CapacitorHttp = registerPlugin("CapacitorHttp", {
        web: () => new CapacitorHttpPluginWeb()
      });
      (function(SystemBarsStyle2) {
        SystemBarsStyle2["Dark"] = "DARK";
        SystemBarsStyle2["Light"] = "LIGHT";
        SystemBarsStyle2["Default"] = "DEFAULT";
      })(SystemBarsStyle || (SystemBarsStyle = {}));
      (function(SystemBarType2) {
        SystemBarType2["StatusBar"] = "StatusBar";
        SystemBarType2["NavigationBar"] = "NavigationBar";
      })(SystemBarType || (SystemBarType = {}));
      SystemBarsPluginWeb = class extends WebPlugin {
        async setStyle() {
          this.unavailable("not available for web");
        }
        async getStyle() {
          throw this.unavailable("not available for web");
        }
        async setAnimation() {
          this.unavailable("not available for web");
        }
        async show() {
          this.unavailable("not available for web");
        }
        async hide() {
          this.unavailable("not available for web");
        }
      };
      SystemBars = registerPlugin("SystemBars", {
        web: () => new SystemBarsPluginWeb()
      });
    }
  });

  // node_modules/@capacitor/preferences/dist/esm/web.js
  var web_exports = {};
  __export(web_exports, {
    PreferencesWeb: () => PreferencesWeb
  });
  var PreferencesWeb;
  var init_web = __esm({
    "node_modules/@capacitor/preferences/dist/esm/web.js"() {
      init_dist();
      PreferencesWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.group = "CapacitorStorage";
        }
        async configure({ group }) {
          if (typeof group === "string") {
            this.group = group;
          }
        }
        async get(options) {
          const value = this.impl.getItem(this.applyPrefix(options.key));
          return { value };
        }
        async set(options) {
          this.impl.setItem(this.applyPrefix(options.key), options.value);
        }
        async remove(options) {
          this.impl.removeItem(this.applyPrefix(options.key));
        }
        async keys() {
          const keys = this.rawKeys().map((k) => k.substring(this.prefix.length));
          return { keys };
        }
        async clear() {
          for (const key of this.rawKeys()) {
            this.impl.removeItem(key);
          }
        }
        async migrate() {
          var _a;
          const migrated = [];
          const existing = [];
          const oldprefix = "_cap_";
          const keys = Object.keys(this.impl).filter((k) => k.indexOf(oldprefix) === 0);
          for (const oldkey of keys) {
            const key = oldkey.substring(oldprefix.length);
            const value = (_a = this.impl.getItem(oldkey)) !== null && _a !== void 0 ? _a : "";
            const { value: currentValue } = await this.get({ key });
            if (typeof currentValue === "string") {
              existing.push(key);
            } else {
              await this.set({ key, value });
              migrated.push(key);
            }
          }
          return { migrated, existing };
        }
        async removeOld() {
          const oldprefix = "_cap_";
          const keys = Object.keys(this.impl).filter((k) => k.indexOf(oldprefix) === 0);
          for (const oldkey of keys) {
            this.impl.removeItem(oldkey);
          }
        }
        get impl() {
          return window.localStorage;
        }
        get prefix() {
          return this.group === "NativeStorage" ? "" : `${this.group}.`;
        }
        rawKeys() {
          return Object.keys(this.impl).filter((k) => k.indexOf(this.prefix) === 0);
        }
        applyPrefix(key) {
          return this.prefix + key;
        }
      };
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/definitions.js
  var Directory, Encoding;
  var init_definitions = __esm({
    "node_modules/@capacitor/filesystem/dist/esm/definitions.js"() {
      (function(Directory2) {
        Directory2["Documents"] = "DOCUMENTS";
        Directory2["Data"] = "DATA";
        Directory2["Library"] = "LIBRARY";
        Directory2["Cache"] = "CACHE";
        Directory2["External"] = "EXTERNAL";
        Directory2["ExternalStorage"] = "EXTERNAL_STORAGE";
        Directory2["ExternalCache"] = "EXTERNAL_CACHE";
        Directory2["LibraryNoCloud"] = "LIBRARY_NO_CLOUD";
        Directory2["Temporary"] = "TEMPORARY";
      })(Directory || (Directory = {}));
      (function(Encoding2) {
        Encoding2["UTF8"] = "utf8";
        Encoding2["ASCII"] = "ascii";
        Encoding2["UTF16"] = "utf16";
      })(Encoding || (Encoding = {}));
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/web.js
  var web_exports2 = {};
  __export(web_exports2, {
    FilesystemWeb: () => FilesystemWeb
  });
  function resolve(path) {
    const posix = path.split("/").filter((item) => item !== ".");
    const newPosix = [];
    posix.forEach((item) => {
      if (item === ".." && newPosix.length > 0 && newPosix[newPosix.length - 1] !== "..") {
        newPosix.pop();
      } else {
        newPosix.push(item);
      }
    });
    return newPosix.join("/");
  }
  function isPathParent(parent, children) {
    parent = resolve(parent);
    children = resolve(children);
    const pathsA = parent.split("/");
    const pathsB = children.split("/");
    return parent !== children && pathsA.every((value, index) => value === pathsB[index]);
  }
  var FilesystemWeb;
  var init_web2 = __esm({
    "node_modules/@capacitor/filesystem/dist/esm/web.js"() {
      init_dist();
      init_definitions();
      FilesystemWeb = class _FilesystemWeb extends WebPlugin {
        constructor() {
          super(...arguments);
          this.DB_VERSION = 1;
          this.DB_NAME = "Disc";
          this._writeCmds = ["add", "put", "delete"];
          this.downloadFile = async (options) => {
            var _a, _b;
            const requestInit = buildRequestInit(options, options.webFetchExtra);
            const response = await fetch(options.url, requestInit);
            let blob;
            if (!options.progress)
              blob = await response.blob();
            else if (!(response === null || response === void 0 ? void 0 : response.body))
              blob = new Blob();
            else {
              const reader = response.body.getReader();
              let bytes = 0;
              const chunks = [];
              const contentType = response.headers.get("content-type");
              const contentLength = parseInt(response.headers.get("content-length") || "0", 10);
              while (true) {
                const { done, value } = await reader.read();
                if (done)
                  break;
                chunks.push(value);
                bytes += (value === null || value === void 0 ? void 0 : value.length) || 0;
                const status2 = {
                  url: options.url,
                  bytes,
                  contentLength
                };
                this.notifyListeners("progress", status2);
              }
              const allChunks = new Uint8Array(bytes);
              let position = 0;
              for (const chunk of chunks) {
                if (typeof chunk === "undefined")
                  continue;
                allChunks.set(chunk, position);
                position += chunk.length;
              }
              blob = new Blob([allChunks.buffer], { type: contentType || void 0 });
            }
            const result = await this.writeFile({
              path: options.path,
              directory: (_a = options.directory) !== null && _a !== void 0 ? _a : void 0,
              recursive: (_b = options.recursive) !== null && _b !== void 0 ? _b : false,
              data: blob
            });
            return { path: result.uri, blob };
          };
        }
        readFileInChunks(_options, _callback) {
          throw this.unavailable("Method not implemented.");
        }
        async initDb() {
          if (this._db !== void 0) {
            return this._db;
          }
          if (!("indexedDB" in window)) {
            throw this.unavailable("This browser doesn't support IndexedDB");
          }
          return new Promise((resolve2, reject) => {
            const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);
            request.onupgradeneeded = _FilesystemWeb.doUpgrade;
            request.onsuccess = () => {
              this._db = request.result;
              resolve2(request.result);
            };
            request.onerror = () => reject(request.error);
            request.onblocked = () => {
              console.warn("db blocked");
            };
          });
        }
        static doUpgrade(event) {
          const eventTarget = event.target;
          const db = eventTarget.result;
          switch (event.oldVersion) {
            case 0:
            case 1:
            default: {
              if (db.objectStoreNames.contains("FileStorage")) {
                db.deleteObjectStore("FileStorage");
              }
              const store = db.createObjectStore("FileStorage", { keyPath: "path" });
              store.createIndex("by_folder", "folder");
            }
          }
        }
        async dbRequest(cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx = conn.transaction(["FileStorage"], readFlag);
              const store = tx.objectStore("FileStorage");
              const req = store[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        async dbIndexRequest(indexName, cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx = conn.transaction(["FileStorage"], readFlag);
              const store = tx.objectStore("FileStorage");
              const index = store.index(indexName);
              const req = index[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        getPath(directory, uriPath) {
          const cleanedUriPath = uriPath !== void 0 ? uriPath.replace(/^[/]+|[/]+$/g, "") : "";
          let fsPath = "";
          if (directory !== void 0)
            fsPath += "/" + directory;
          if (uriPath !== "")
            fsPath += "/" + cleanedUriPath;
          return fsPath;
        }
        async clear() {
          const conn = await this.initDb();
          const tx = conn.transaction(["FileStorage"], "readwrite");
          const store = tx.objectStore("FileStorage");
          store.clear();
        }
        /**
         * Read a file from disk
         * @param options options for the file read
         * @return a promise that resolves with the read file data result
         */
        async readFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          return { data: entry.content ? entry.content : "" };
        }
        /**
         * Write a file to disk in the specified location on device
         * @param options options for the file write
         * @return a promise that resolves with the file write result
         */
        async writeFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const doRecursive = options.recursive;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: doRecursive
              });
            }
          }
          if (!encoding && !(data instanceof Blob)) {
            data = data.indexOf(",") >= 0 ? data.split(",")[1] : data;
            if (!this.isBase64String(data))
              throw Error("The supplied data is not valid base64 content.");
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data instanceof Blob ? data.size : data.length,
            ctime: now,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
          return {
            uri: pathObj.path
          };
        }
        /**
         * Append to a file on disk in the specified location on device
         * @param options options for the file append
         * @return a promise that resolves with the file write result
         */
        async appendFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const now = Date.now();
          let ctime = now;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: true
              });
            }
          }
          if (!encoding && !this.isBase64String(data))
            throw Error("The supplied data is not valid base64 content.");
          if (occupiedEntry !== void 0) {
            if (occupiedEntry.content instanceof Blob) {
              throw Error("The occupied entry contains a Blob object which cannot be appended to.");
            }
            if (occupiedEntry.content !== void 0 && !encoding) {
              data = btoa(atob(occupiedEntry.content) + atob(data));
            } else {
              data = occupiedEntry.content + data;
            }
            ctime = occupiedEntry.ctime;
          }
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data.length,
            ctime,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Delete a file from disk
         * @param options options for the file delete
         * @return a promise that resolves with the deleted file data result
         */
        async deleteFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(path)]);
          if (entries.length !== 0)
            throw Error("Folder is not empty.");
          await this.dbRequest("delete", [path]);
        }
        /**
         * Create a directory.
         * @param options options for the mkdir
         * @return a promise that resolves with the mkdir result
         */
        async mkdir(options) {
          const path = this.getPath(options.directory, options.path);
          const doRecursive = options.recursive;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const depth = (path.match(/\//g) || []).length;
          const parentEntry = await this.dbRequest("get", [parentPath]);
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (depth === 1)
            throw Error("Cannot create Root directory");
          if (occupiedEntry !== void 0)
            throw Error("Current directory does already exist.");
          if (!doRecursive && depth !== 2 && parentEntry === void 0)
            throw Error("Parent directory must exist");
          if (doRecursive && depth !== 2 && parentEntry === void 0) {
            const parentArgPath = parentPath.substr(parentPath.indexOf("/", 1));
            await this.mkdir({
              path: parentArgPath,
              directory: options.directory,
              recursive: doRecursive
            });
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "directory",
            size: 0,
            ctime: now,
            mtime: now
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Remove a directory
         * @param options the options for the directory remove
         */
        async rmdir(options) {
          const { path, directory, recursive } = options;
          const fullPath = this.getPath(directory, path);
          const entry = await this.dbRequest("get", [fullPath]);
          if (entry === void 0)
            throw Error("Folder does not exist.");
          if (entry.type !== "directory")
            throw Error("Requested path is not a directory");
          const readDirResult = await this.readdir({ path, directory });
          if (readDirResult.files.length !== 0 && !recursive)
            throw Error("Folder is not empty");
          for (const entry2 of readDirResult.files) {
            const entryPath = `${path}/${entry2.name}`;
            const entryObj = await this.stat({ path: entryPath, directory });
            if (entryObj.type === "file") {
              await this.deleteFile({ path: entryPath, directory });
            } else {
              await this.rmdir({ path: entryPath, directory, recursive });
            }
          }
          await this.dbRequest("delete", [fullPath]);
        }
        /**
         * Return a list of files from the directory (not recursive)
         * @param options the options for the readdir operation
         * @return a promise that resolves with the readdir directory listing result
         */
        async readdir(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (options.path !== "" && entry === void 0)
            throw Error("Folder does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(path)]);
          const files = await Promise.all(entries.map(async (e) => {
            let subEntry = await this.dbRequest("get", [e]);
            if (subEntry === void 0) {
              subEntry = await this.dbRequest("get", [e + "/"]);
            }
            return {
              name: e.substring(path.length + 1),
              type: subEntry.type,
              size: subEntry.size,
              ctime: subEntry.ctime,
              mtime: subEntry.mtime,
              uri: subEntry.path
            };
          }));
          return { files };
        }
        /**
         * Return full File URI for a path and directory
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async getUri(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          return {
            uri: (entry === null || entry === void 0 ? void 0 : entry.path) || path
          };
        }
        /**
         * Return data about a file
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async stat(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          if (entry === void 0)
            throw Error("Entry does not exist.");
          return {
            name: entry.path.substring(path.length + 1),
            type: entry.type,
            size: entry.size,
            ctime: entry.ctime,
            mtime: entry.mtime,
            uri: entry.path
          };
        }
        /**
         * Rename a file or directory
         * @param options the options for the rename operation
         * @return a promise that resolves with the rename result
         */
        async rename(options) {
          await this._copy(options, true);
          return;
        }
        /**
         * Copy a file or directory
         * @param options the options for the copy operation
         * @return a promise that resolves with the copy result
         */
        async copy(options) {
          return this._copy(options, false);
        }
        async requestPermissions() {
          return { publicStorage: "granted" };
        }
        async checkPermissions() {
          return { publicStorage: "granted" };
        }
        /**
         * Function that can perform a copy or a rename
         * @param options the options for the rename operation
         * @param doRename whether to perform a rename or copy operation
         * @return a promise that resolves with the result
         */
        async _copy(options, doRename = false) {
          let { toDirectory } = options;
          const { to, from, directory: fromDirectory } = options;
          if (!to || !from) {
            throw Error("Both to and from must be provided");
          }
          if (!toDirectory) {
            toDirectory = fromDirectory;
          }
          const fromPath = this.getPath(fromDirectory, from);
          const toPath = this.getPath(toDirectory, to);
          if (fromPath === toPath) {
            return {
              uri: toPath
            };
          }
          if (isPathParent(fromPath, toPath)) {
            throw Error("To path cannot contain the from path");
          }
          let toObj;
          try {
            toObj = await this.stat({
              path: to,
              directory: toDirectory
            });
          } catch (_a) {
            const toPathComponents = to.split("/");
            toPathComponents.pop();
            const toPath2 = toPathComponents.join("/");
            if (toPathComponents.length > 0) {
              const toParentDirectory = await this.stat({
                path: toPath2,
                directory: toDirectory
              });
              if (toParentDirectory.type !== "directory") {
                throw new Error("Parent directory of the to path is a file");
              }
            }
          }
          if (toObj && toObj.type === "directory") {
            throw new Error("Cannot overwrite a directory with a file");
          }
          const fromObj = await this.stat({
            path: from,
            directory: fromDirectory
          });
          const updateTime = async (path, ctime2, mtime) => {
            const fullPath = this.getPath(toDirectory, path);
            const entry = await this.dbRequest("get", [fullPath]);
            entry.ctime = ctime2;
            entry.mtime = mtime;
            await this.dbRequest("put", [entry]);
          };
          const ctime = fromObj.ctime ? fromObj.ctime : Date.now();
          switch (fromObj.type) {
            // The "from" object is a file
            case "file": {
              const file = await this.readFile({
                path: from,
                directory: fromDirectory
              });
              if (doRename) {
                await this.deleteFile({
                  path: from,
                  directory: fromDirectory
                });
              }
              let encoding;
              if (!(file.data instanceof Blob) && !this.isBase64String(file.data)) {
                encoding = Encoding.UTF8;
              }
              const writeResult = await this.writeFile({
                path: to,
                directory: toDirectory,
                data: file.data,
                encoding
              });
              if (doRename) {
                await updateTime(to, ctime, fromObj.mtime);
              }
              return writeResult;
            }
            case "directory": {
              if (toObj) {
                throw Error("Cannot move a directory over an existing object");
              }
              try {
                await this.mkdir({
                  path: to,
                  directory: toDirectory,
                  recursive: false
                });
                if (doRename) {
                  await updateTime(to, ctime, fromObj.mtime);
                }
              } catch (_b) {
              }
              const contents = (await this.readdir({
                path: from,
                directory: fromDirectory
              })).files;
              for (const filename of contents) {
                await this._copy({
                  from: `${from}/${filename.name}`,
                  to: `${to}/${filename.name}`,
                  directory: fromDirectory,
                  toDirectory
                }, doRename);
              }
              if (doRename) {
                await this.rmdir({
                  path: from,
                  directory: fromDirectory
                });
              }
            }
          }
          return {
            uri: toPath
          };
        }
        isBase64String(str) {
          try {
            return btoa(atob(str)) == str;
          } catch (_a) {
            return false;
          }
        }
      };
      FilesystemWeb._debug = true;
    }
  });

  // node_modules/@capacitor/share/dist/esm/web.js
  var web_exports3 = {};
  __export(web_exports3, {
    ShareWeb: () => ShareWeb
  });
  var ShareWeb;
  var init_web3 = __esm({
    "node_modules/@capacitor/share/dist/esm/web.js"() {
      init_dist();
      ShareWeb = class extends WebPlugin {
        async canShare() {
          if (typeof navigator === "undefined" || !navigator.share) {
            return { value: false };
          } else {
            return { value: true };
          }
        }
        async share(options) {
          if (typeof navigator === "undefined" || !navigator.share) {
            throw this.unavailable("Share API not available in this browser");
          }
          await navigator.share({
            title: options.title,
            text: options.text,
            url: options.url
          });
          return {};
        }
      };
    }
  });

  // node_modules/@capacitor/app/dist/esm/web.js
  var web_exports4 = {};
  __export(web_exports4, {
    AppWeb: () => AppWeb
  });
  var AppWeb;
  var init_web4 = __esm({
    "node_modules/@capacitor/app/dist/esm/web.js"() {
      init_dist();
      AppWeb = class extends WebPlugin {
        constructor() {
          super();
          this.handleVisibilityChange = () => {
            const data = {
              isActive: document.hidden !== true
            };
            this.notifyListeners("appStateChange", data);
            if (document.hidden) {
              this.notifyListeners("pause", null);
            } else {
              this.notifyListeners("resume", null);
            }
          };
          document.addEventListener("visibilitychange", this.handleVisibilityChange, false);
        }
        exitApp() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getInfo() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getLaunchUrl() {
          return { url: "" };
        }
        async getState() {
          return { isActive: document.hidden !== true };
        }
        async minimizeApp() {
          throw this.unimplemented("Not implemented on web.");
        }
        async toggleBackButtonHandler() {
          throw this.unimplemented("Not implemented on web.");
        }
        async toggleEdgeGestureHandler() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getAppLanguage() {
          return {
            value: navigator.language.split("-")[0].toLowerCase()
          };
        }
      };
    }
  });

  // node_modules/@capacitor/splash-screen/dist/esm/web.js
  var web_exports5 = {};
  __export(web_exports5, {
    SplashScreenWeb: () => SplashScreenWeb
  });
  var SplashScreenWeb;
  var init_web5 = __esm({
    "node_modules/@capacitor/splash-screen/dist/esm/web.js"() {
      init_dist();
      SplashScreenWeb = class extends WebPlugin {
        async show(_options) {
          return void 0;
        }
        async hide(_options) {
          return void 0;
        }
      };
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/generated/error-codes.js
  var PURCHASES_ERROR_CODE;
  var init_error_codes = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/generated/error-codes.js"() {
      (function(PURCHASES_ERROR_CODE2) {
        PURCHASES_ERROR_CODE2["UNKNOWN_ERROR"] = "0";
        PURCHASES_ERROR_CODE2["PURCHASE_CANCELLED_ERROR"] = "1";
        PURCHASES_ERROR_CODE2["STORE_PROBLEM_ERROR"] = "2";
        PURCHASES_ERROR_CODE2["PURCHASE_NOT_ALLOWED_ERROR"] = "3";
        PURCHASES_ERROR_CODE2["PURCHASE_INVALID_ERROR"] = "4";
        PURCHASES_ERROR_CODE2["PRODUCT_NOT_AVAILABLE_FOR_PURCHASE_ERROR"] = "5";
        PURCHASES_ERROR_CODE2["PRODUCT_ALREADY_PURCHASED_ERROR"] = "6";
        PURCHASES_ERROR_CODE2["RECEIPT_ALREADY_IN_USE_ERROR"] = "7";
        PURCHASES_ERROR_CODE2["INVALID_RECEIPT_ERROR"] = "8";
        PURCHASES_ERROR_CODE2["MISSING_RECEIPT_FILE_ERROR"] = "9";
        PURCHASES_ERROR_CODE2["NETWORK_ERROR"] = "10";
        PURCHASES_ERROR_CODE2["INVALID_CREDENTIALS_ERROR"] = "11";
        PURCHASES_ERROR_CODE2["UNEXPECTED_BACKEND_RESPONSE_ERROR"] = "12";
        PURCHASES_ERROR_CODE2["RECEIPT_IN_USE_BY_OTHER_SUBSCRIBER_ERROR"] = "13";
        PURCHASES_ERROR_CODE2["INVALID_APP_USER_ID_ERROR"] = "14";
        PURCHASES_ERROR_CODE2["OPERATION_ALREADY_IN_PROGRESS_ERROR"] = "15";
        PURCHASES_ERROR_CODE2["UNKNOWN_BACKEND_ERROR"] = "16";
        PURCHASES_ERROR_CODE2["INVALID_APPLE_SUBSCRIPTION_KEY_ERROR"] = "17";
        PURCHASES_ERROR_CODE2["INELIGIBLE_ERROR"] = "18";
        PURCHASES_ERROR_CODE2["INSUFFICIENT_PERMISSIONS_ERROR"] = "19";
        PURCHASES_ERROR_CODE2["PAYMENT_PENDING_ERROR"] = "20";
        PURCHASES_ERROR_CODE2["INVALID_SUBSCRIBER_ATTRIBUTES_ERROR"] = "21";
        PURCHASES_ERROR_CODE2["LOG_OUT_ANONYMOUS_USER_ERROR"] = "22";
        PURCHASES_ERROR_CODE2["CONFIGURATION_ERROR"] = "23";
        PURCHASES_ERROR_CODE2["UNSUPPORTED_ERROR"] = "24";
        PURCHASES_ERROR_CODE2["EMPTY_SUBSCRIBER_ATTRIBUTES_ERROR"] = "25";
        PURCHASES_ERROR_CODE2["PRODUCT_DISCOUNT_MISSING_IDENTIFIER_ERROR"] = "26";
        PURCHASES_ERROR_CODE2["PRODUCT_DISCOUNT_MISSING_SUBSCRIPTION_GROUP_IDENTIFIER_ERROR"] = "28";
        PURCHASES_ERROR_CODE2["CUSTOMER_INFO_ERROR"] = "29";
        PURCHASES_ERROR_CODE2["SYSTEM_INFO_ERROR"] = "30";
        PURCHASES_ERROR_CODE2["BEGIN_REFUND_REQUEST_ERROR"] = "31";
        PURCHASES_ERROR_CODE2["PRODUCT_REQUEST_TIMED_OUT_ERROR"] = "32";
        PURCHASES_ERROR_CODE2["API_ENDPOINT_BLOCKED"] = "33";
        PURCHASES_ERROR_CODE2["INVALID_PROMOTIONAL_OFFER_ERROR"] = "34";
        PURCHASES_ERROR_CODE2["OFFLINE_CONNECTION_ERROR"] = "35";
        PURCHASES_ERROR_CODE2["FEATURE_NOT_AVAILABLE_IN_CUSTOM_ENTITLEMENTS_COMPUTATION_MODE"] = "36";
        PURCHASES_ERROR_CODE2["SIGNATURE_VERIFICATION_ERROR"] = "37";
        PURCHASES_ERROR_CODE2["FEATURE_NOT_SUPPORTED_WITH_STORE_KIT_1"] = "38";
        PURCHASES_ERROR_CODE2["INVALID_WEB_PURCHASE_TOKEN"] = "39";
        PURCHASES_ERROR_CODE2["PURCHASE_BELONGS_TO_OTHER_USER"] = "40";
        PURCHASES_ERROR_CODE2["EXPIRED_WEB_PURCHASE_TOKEN"] = "41";
        PURCHASES_ERROR_CODE2["TEST_STORE_SIMULATED_PURCHASE_ERROR"] = "42";
      })(PURCHASES_ERROR_CODE || (PURCHASES_ERROR_CODE = {}));
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/errors.js
  var __extends, UninitializedPurchasesError, UnsupportedPlatformError;
  var init_errors = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/errors.js"() {
      init_error_codes();
      __extends = /* @__PURE__ */ (function() {
        var extendStatics = function(d, b) {
          extendStatics = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function(d2, b2) {
            d2.__proto__ = b2;
          } || function(d2, b2) {
            for (var p in b2) if (Object.prototype.hasOwnProperty.call(b2, p)) d2[p] = b2[p];
          };
          return extendStatics(d, b);
        };
        return function(d, b) {
          if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
          extendStatics(d, b);
          function __() {
            this.constructor = d;
          }
          d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
        };
      })();
      UninitializedPurchasesError = /** @class */
      (function(_super) {
        __extends(UninitializedPurchasesError2, _super);
        function UninitializedPurchasesError2() {
          var _this = _super.call(this, "There is no singleton instance. Make sure you configure Purchases before trying to get the default instance. More info here: https://errors.rev.cat/configuring-sdk") || this;
          Object.setPrototypeOf(_this, UninitializedPurchasesError2.prototype);
          return _this;
        }
        return UninitializedPurchasesError2;
      })(Error);
      UnsupportedPlatformError = /** @class */
      (function(_super) {
        __extends(UnsupportedPlatformError2, _super);
        function UnsupportedPlatformError2() {
          var _this = _super.call(this, "This method is not available in the current platform.") || this;
          Object.setPrototypeOf(_this, UnsupportedPlatformError2.prototype);
          return _this;
        }
        return UnsupportedPlatformError2;
      })(Error);
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/errorNormalizer.js
  function isRecord(value) {
    return typeof value === "object" && value !== null;
  }
  function readPayload(error) {
    for (var _i = 0, PAYLOAD_KEYS_1 = PAYLOAD_KEYS; _i < PAYLOAD_KEYS_1.length; _i++) {
      var key = PAYLOAD_KEYS_1[_i];
      var candidate = error[key];
      if (isRecord(candidate)) {
        return candidate;
      }
    }
    return {};
  }
  function firstString() {
    var values = [];
    for (var _i = 0; _i < arguments.length; _i++) {
      values[_i] = arguments[_i];
    }
    for (var _a = 0, values_1 = values; _a < values_1.length; _a++) {
      var value = values_1[_a];
      if (typeof value === "string") {
        return value;
      }
    }
    return "";
  }
  function readCode(error, payload) {
    var _a;
    var candidate = (_a = error.code) !== null && _a !== void 0 ? _a : payload.code;
    var code = String(candidate);
    return /^\d+$/.test(code) ? code : void 0;
  }
  function normalizePurchasesError(error) {
    if (!isRecord(error)) {
      return error;
    }
    var payload = readPayload(error);
    var code = readCode(error, payload);
    if (code === void 0) {
      return error;
    }
    error.code = code;
    var userInfo = __assign({}, payload);
    if (typeof userInfo.readableErrorCode !== "string") {
      userInfo.readableErrorCode = firstString(payload.readableErrorCode, error.readableErrorCode);
    }
    error.userInfo = userInfo;
    if (typeof error.message !== "string" || error.message === "") {
      error.message = firstString(payload.message);
    }
    if (typeof error.readableErrorCode !== "string") {
      error.readableErrorCode = userInfo.readableErrorCode;
    }
    if (typeof error.underlyingErrorMessage !== "string") {
      error.underlyingErrorMessage = firstString(payload.underlyingErrorMessage);
    }
    error.userCancelled = code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR;
    return error;
  }
  var __assign, PAYLOAD_KEYS;
  var init_errorNormalizer = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/errorNormalizer.js"() {
      init_error_codes();
      __assign = function() {
        __assign = Object.assign || function(t) {
          for (var s2, i = 1, n2 = arguments.length; i < n2; i++) {
            s2 = arguments[i];
            for (var p in s2) if (Object.prototype.hasOwnProperty.call(s2, p))
              t[p] = s2[p];
          }
          return t;
        };
        return __assign.apply(this, arguments);
      };
      PAYLOAD_KEYS = ["userInfo", "data", "info"];
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/customerInfo.js
  var init_customerInfo = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/customerInfo.js"() {
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/offerings.js
  var PACKAGE_TYPE, INTRO_ELIGIBILITY_STATUS, PRODUCT_CATEGORY, PRODUCT_TYPE, PRORATION_MODE, STORE_REPLACEMENT_MODE, BILLING_PLAN_TYPE, RECURRENCE_MODE, OFFER_PAYMENT_MODE, PERIOD_UNIT;
  var init_offerings = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/offerings.js"() {
      (function(PACKAGE_TYPE2) {
        PACKAGE_TYPE2["UNKNOWN"] = "UNKNOWN";
        PACKAGE_TYPE2["CUSTOM"] = "CUSTOM";
        PACKAGE_TYPE2["LIFETIME"] = "LIFETIME";
        PACKAGE_TYPE2["ANNUAL"] = "ANNUAL";
        PACKAGE_TYPE2["SIX_MONTH"] = "SIX_MONTH";
        PACKAGE_TYPE2["THREE_MONTH"] = "THREE_MONTH";
        PACKAGE_TYPE2["TWO_MONTH"] = "TWO_MONTH";
        PACKAGE_TYPE2["MONTHLY"] = "MONTHLY";
        PACKAGE_TYPE2["WEEKLY"] = "WEEKLY";
      })(PACKAGE_TYPE || (PACKAGE_TYPE = {}));
      (function(INTRO_ELIGIBILITY_STATUS2) {
        INTRO_ELIGIBILITY_STATUS2[INTRO_ELIGIBILITY_STATUS2["INTRO_ELIGIBILITY_STATUS_UNKNOWN"] = 0] = "INTRO_ELIGIBILITY_STATUS_UNKNOWN";
        INTRO_ELIGIBILITY_STATUS2[INTRO_ELIGIBILITY_STATUS2["INTRO_ELIGIBILITY_STATUS_INELIGIBLE"] = 1] = "INTRO_ELIGIBILITY_STATUS_INELIGIBLE";
        INTRO_ELIGIBILITY_STATUS2[INTRO_ELIGIBILITY_STATUS2["INTRO_ELIGIBILITY_STATUS_ELIGIBLE"] = 2] = "INTRO_ELIGIBILITY_STATUS_ELIGIBLE";
        INTRO_ELIGIBILITY_STATUS2[INTRO_ELIGIBILITY_STATUS2["INTRO_ELIGIBILITY_STATUS_NO_INTRO_OFFER_EXISTS"] = 3] = "INTRO_ELIGIBILITY_STATUS_NO_INTRO_OFFER_EXISTS";
      })(INTRO_ELIGIBILITY_STATUS || (INTRO_ELIGIBILITY_STATUS = {}));
      (function(PRODUCT_CATEGORY2) {
        PRODUCT_CATEGORY2["NON_SUBSCRIPTION"] = "NON_SUBSCRIPTION";
        PRODUCT_CATEGORY2["SUBSCRIPTION"] = "SUBSCRIPTION";
        PRODUCT_CATEGORY2["UNKNOWN"] = "UNKNOWN";
      })(PRODUCT_CATEGORY || (PRODUCT_CATEGORY = {}));
      (function(PRODUCT_TYPE2) {
        PRODUCT_TYPE2["CONSUMABLE"] = "CONSUMABLE";
        PRODUCT_TYPE2["NON_CONSUMABLE"] = "NON_CONSUMABLE";
        PRODUCT_TYPE2["NON_RENEWABLE_SUBSCRIPTION"] = "NON_RENEWABLE_SUBSCRIPTION";
        PRODUCT_TYPE2["AUTO_RENEWABLE_SUBSCRIPTION"] = "AUTO_RENEWABLE_SUBSCRIPTION";
        PRODUCT_TYPE2["PREPAID_SUBSCRIPTION"] = "PREPAID_SUBSCRIPTION";
        PRODUCT_TYPE2["UNKNOWN"] = "UNKNOWN";
      })(PRODUCT_TYPE || (PRODUCT_TYPE = {}));
      (function(PRORATION_MODE2) {
        PRORATION_MODE2[PRORATION_MODE2["UNKNOWN_SUBSCRIPTION_UPGRADE_DOWNGRADE_POLICY"] = 0] = "UNKNOWN_SUBSCRIPTION_UPGRADE_DOWNGRADE_POLICY";
        PRORATION_MODE2[PRORATION_MODE2["IMMEDIATE_WITH_TIME_PRORATION"] = 1] = "IMMEDIATE_WITH_TIME_PRORATION";
        PRORATION_MODE2[PRORATION_MODE2["IMMEDIATE_AND_CHARGE_PRORATED_PRICE"] = 2] = "IMMEDIATE_AND_CHARGE_PRORATED_PRICE";
        PRORATION_MODE2[PRORATION_MODE2["IMMEDIATE_WITHOUT_PRORATION"] = 3] = "IMMEDIATE_WITHOUT_PRORATION";
        PRORATION_MODE2[PRORATION_MODE2["DEFERRED"] = 6] = "DEFERRED";
        PRORATION_MODE2[PRORATION_MODE2["IMMEDIATE_AND_CHARGE_FULL_PRICE"] = 5] = "IMMEDIATE_AND_CHARGE_FULL_PRICE";
      })(PRORATION_MODE || (PRORATION_MODE = {}));
      (function(STORE_REPLACEMENT_MODE2) {
        STORE_REPLACEMENT_MODE2["WITHOUT_PRORATION"] = "WITHOUT_PRORATION";
        STORE_REPLACEMENT_MODE2["WITH_TIME_PRORATION"] = "WITH_TIME_PRORATION";
        STORE_REPLACEMENT_MODE2["CHARGE_FULL_PRICE"] = "CHARGE_FULL_PRICE";
        STORE_REPLACEMENT_MODE2["CHARGE_PRORATED_PRICE"] = "CHARGE_PRORATED_PRICE";
        STORE_REPLACEMENT_MODE2["DEFERRED"] = "DEFERRED";
      })(STORE_REPLACEMENT_MODE || (STORE_REPLACEMENT_MODE = {}));
      (function(BILLING_PLAN_TYPE2) {
        BILLING_PLAN_TYPE2["UP_FRONT"] = "UP_FRONT";
        BILLING_PLAN_TYPE2["MONTHLY"] = "MONTHLY";
        BILLING_PLAN_TYPE2["UNKNOWN"] = "UNKNOWN";
      })(BILLING_PLAN_TYPE || (BILLING_PLAN_TYPE = {}));
      (function(RECURRENCE_MODE2) {
        RECURRENCE_MODE2[RECURRENCE_MODE2["INFINITE_RECURRING"] = 1] = "INFINITE_RECURRING";
        RECURRENCE_MODE2[RECURRENCE_MODE2["FINITE_RECURRING"] = 2] = "FINITE_RECURRING";
        RECURRENCE_MODE2[RECURRENCE_MODE2["NON_RECURRING"] = 3] = "NON_RECURRING";
      })(RECURRENCE_MODE || (RECURRENCE_MODE = {}));
      (function(OFFER_PAYMENT_MODE2) {
        OFFER_PAYMENT_MODE2["FREE_TRIAL"] = "FREE_TRIAL";
        OFFER_PAYMENT_MODE2["SINGLE_PAYMENT"] = "SINGLE_PAYMENT";
        OFFER_PAYMENT_MODE2["DISCOUNTED_RECURRING_PAYMENT"] = "DISCOUNTED_RECURRING_PAYMENT";
      })(OFFER_PAYMENT_MODE || (OFFER_PAYMENT_MODE = {}));
      (function(PERIOD_UNIT2) {
        PERIOD_UNIT2["DAY"] = "DAY";
        PERIOD_UNIT2["WEEK"] = "WEEK";
        PERIOD_UNIT2["MONTH"] = "MONTH";
        PERIOD_UNIT2["YEAR"] = "YEAR";
        PERIOD_UNIT2["UNKNOWN"] = "UNKNOWN";
      })(PERIOD_UNIT || (PERIOD_UNIT = {}));
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/enums.js
  var PURCHASE_TYPE, BILLING_FEATURE, REFUND_REQUEST_STATUS, LOG_LEVEL, IN_APP_MESSAGE_TYPE, ENTITLEMENT_VERIFICATION_MODE, VERIFICATION_RESULT, PAYWALL_RESULT, DEVICE_IDENTIFIER_COLLECTION_MODE, STOREKIT_VERSION, PURCHASES_ARE_COMPLETED_BY_TYPE;
  var init_enums = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/enums.js"() {
      (function(PURCHASE_TYPE2) {
        PURCHASE_TYPE2["INAPP"] = "inapp";
        PURCHASE_TYPE2["SUBS"] = "subs";
      })(PURCHASE_TYPE || (PURCHASE_TYPE = {}));
      (function(BILLING_FEATURE2) {
        BILLING_FEATURE2[BILLING_FEATURE2["SUBSCRIPTIONS"] = 0] = "SUBSCRIPTIONS";
        BILLING_FEATURE2[BILLING_FEATURE2["SUBSCRIPTIONS_UPDATE"] = 1] = "SUBSCRIPTIONS_UPDATE";
        BILLING_FEATURE2[BILLING_FEATURE2["IN_APP_ITEMS_ON_VR"] = 2] = "IN_APP_ITEMS_ON_VR";
        BILLING_FEATURE2[BILLING_FEATURE2["SUBSCRIPTIONS_ON_VR"] = 3] = "SUBSCRIPTIONS_ON_VR";
        BILLING_FEATURE2[BILLING_FEATURE2["PRICE_CHANGE_CONFIRMATION"] = 4] = "PRICE_CHANGE_CONFIRMATION";
      })(BILLING_FEATURE || (BILLING_FEATURE = {}));
      (function(REFUND_REQUEST_STATUS2) {
        REFUND_REQUEST_STATUS2[REFUND_REQUEST_STATUS2["SUCCESS"] = 0] = "SUCCESS";
        REFUND_REQUEST_STATUS2[REFUND_REQUEST_STATUS2["USER_CANCELLED"] = 1] = "USER_CANCELLED";
        REFUND_REQUEST_STATUS2[REFUND_REQUEST_STATUS2["ERROR"] = 2] = "ERROR";
      })(REFUND_REQUEST_STATUS || (REFUND_REQUEST_STATUS = {}));
      (function(LOG_LEVEL2) {
        LOG_LEVEL2["VERBOSE"] = "VERBOSE";
        LOG_LEVEL2["DEBUG"] = "DEBUG";
        LOG_LEVEL2["INFO"] = "INFO";
        LOG_LEVEL2["WARN"] = "WARN";
        LOG_LEVEL2["ERROR"] = "ERROR";
      })(LOG_LEVEL || (LOG_LEVEL = {}));
      (function(IN_APP_MESSAGE_TYPE2) {
        IN_APP_MESSAGE_TYPE2[IN_APP_MESSAGE_TYPE2["BILLING_ISSUE"] = 0] = "BILLING_ISSUE";
        IN_APP_MESSAGE_TYPE2[IN_APP_MESSAGE_TYPE2["PRICE_INCREASE_CONSENT"] = 1] = "PRICE_INCREASE_CONSENT";
        IN_APP_MESSAGE_TYPE2[IN_APP_MESSAGE_TYPE2["GENERIC"] = 2] = "GENERIC";
        IN_APP_MESSAGE_TYPE2[IN_APP_MESSAGE_TYPE2["WIN_BACK_OFFER"] = 3] = "WIN_BACK_OFFER";
      })(IN_APP_MESSAGE_TYPE || (IN_APP_MESSAGE_TYPE = {}));
      (function(ENTITLEMENT_VERIFICATION_MODE2) {
        ENTITLEMENT_VERIFICATION_MODE2["DISABLED"] = "DISABLED";
        ENTITLEMENT_VERIFICATION_MODE2["INFORMATIONAL"] = "INFORMATIONAL";
      })(ENTITLEMENT_VERIFICATION_MODE || (ENTITLEMENT_VERIFICATION_MODE = {}));
      (function(VERIFICATION_RESULT2) {
        VERIFICATION_RESULT2["NOT_REQUESTED"] = "NOT_REQUESTED";
        VERIFICATION_RESULT2["VERIFIED"] = "VERIFIED";
        VERIFICATION_RESULT2["FAILED"] = "FAILED";
        VERIFICATION_RESULT2["VERIFIED_ON_DEVICE"] = "VERIFIED_ON_DEVICE";
      })(VERIFICATION_RESULT || (VERIFICATION_RESULT = {}));
      (function(PAYWALL_RESULT2) {
        PAYWALL_RESULT2["NOT_PRESENTED"] = "NOT_PRESENTED";
        PAYWALL_RESULT2["ERROR"] = "ERROR";
        PAYWALL_RESULT2["CANCELLED"] = "CANCELLED";
        PAYWALL_RESULT2["PURCHASED"] = "PURCHASED";
        PAYWALL_RESULT2["RESTORED"] = "RESTORED";
      })(PAYWALL_RESULT || (PAYWALL_RESULT = {}));
      (function(DEVICE_IDENTIFIER_COLLECTION_MODE2) {
        DEVICE_IDENTIFIER_COLLECTION_MODE2["AUTOMATIC"] = "AUTOMATIC";
        DEVICE_IDENTIFIER_COLLECTION_MODE2["FUNCTIONAL"] = "FUNCTIONAL";
        DEVICE_IDENTIFIER_COLLECTION_MODE2["MANUAL_ONLY"] = "MANUAL_ONLY";
      })(DEVICE_IDENTIFIER_COLLECTION_MODE || (DEVICE_IDENTIFIER_COLLECTION_MODE = {}));
      (function(STOREKIT_VERSION2) {
        STOREKIT_VERSION2["STOREKIT_1"] = "STOREKIT_1";
        STOREKIT_VERSION2["STOREKIT_2"] = "STOREKIT_2";
        STOREKIT_VERSION2["DEFAULT"] = "DEFAULT";
      })(STOREKIT_VERSION || (STOREKIT_VERSION = {}));
      (function(PURCHASES_ARE_COMPLETED_BY_TYPE2) {
        PURCHASES_ARE_COMPLETED_BY_TYPE2["MY_APP"] = "MY_APP";
        PURCHASES_ARE_COMPLETED_BY_TYPE2["REVENUECAT"] = "REVENUECAT";
      })(PURCHASES_ARE_COMPLETED_BY_TYPE || (PURCHASES_ARE_COMPLETED_BY_TYPE = {}));
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/purchaseParams.js
  var init_purchaseParams = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/purchaseParams.js"() {
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/purchasesConfiguration.js
  var init_purchasesConfiguration = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/purchasesConfiguration.js"() {
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/callbackTypes.js
  var init_callbackTypes = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/callbackTypes.js"() {
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/webRedemption.js
  var WebPurchaseRedemptionResultType;
  var init_webRedemption = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/webRedemption.js"() {
      (function(WebPurchaseRedemptionResultType2) {
        WebPurchaseRedemptionResultType2["SUCCESS"] = "SUCCESS";
        WebPurchaseRedemptionResultType2["ERROR"] = "ERROR";
        WebPurchaseRedemptionResultType2["PURCHASE_BELONGS_TO_OTHER_USER"] = "PURCHASE_BELONGS_TO_OTHER_USER";
        WebPurchaseRedemptionResultType2["INVALID_TOKEN"] = "INVALID_TOKEN";
        WebPurchaseRedemptionResultType2["EXPIRED"] = "EXPIRED";
      })(WebPurchaseRedemptionResultType || (WebPurchaseRedemptionResultType = {}));
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/storefront.js
  var init_storefront = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/storefront.js"() {
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/virtualCurrency.js
  var init_virtualCurrency = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/virtualCurrency.js"() {
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/paywallInteractionEvent.js
  var init_paywallInteractionEvent = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/paywallInteractionEvent.js"() {
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/adRewards.js
  var init_adRewards = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/adRewards.js"() {
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/authentication.js
  var IDENTITY_SOURCE;
  var init_authentication = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/authentication.js"() {
      (function(IDENTITY_SOURCE2) {
        IDENTITY_SOURCE2["SIGN_IN_WITH_APPLE"] = "apple";
        IDENTITY_SOURCE2["OIDC"] = "oidc";
        IDENTITY_SOURCE2["GOOGLE"] = "google";
        IDENTITY_SOURCE2["FIREBASE"] = "firebase";
        IDENTITY_SOURCE2["FACEBOOK"] = "facebook";
      })(IDENTITY_SOURCE || (IDENTITY_SOURCE = {}));
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/customerAttribute.js
  var init_customerAttribute = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/customerAttribute.js"() {
    }
  });

  // node_modules/@revenuecat/purchases-typescript-internal-esm/dist/index.js
  var init_dist2 = __esm({
    "node_modules/@revenuecat/purchases-typescript-internal-esm/dist/index.js"() {
      init_errors();
      init_errorNormalizer();
      init_customerInfo();
      init_offerings();
      init_enums();
      init_purchaseParams();
      init_purchasesConfiguration();
      init_callbackTypes();
      init_webRedemption();
      init_storefront();
      init_virtualCurrency();
      init_paywallInteractionEvent();
      init_adRewards();
      init_authentication();
      init_customerAttribute();
    }
  });

  // node_modules/@revenuecat/purchases-capacitor/dist/esm/web.js
  var web_exports6 = {};
  __export(web_exports6, {
    PurchasesWeb: () => PurchasesWeb
  });
  var PurchasesWeb;
  var init_web6 = __esm({
    "node_modules/@revenuecat/purchases-capacitor/dist/esm/web.js"() {
      init_dist();
      init_dist2();
      PurchasesWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.shouldMockWebResults = false;
          this.webNotSupportedErrorMessage = "Web not supported in this plugin.";
          this.mockEmptyCustomerInfo = {
            entitlements: {
              all: {},
              active: {},
              verification: VERIFICATION_RESULT.NOT_REQUESTED
            },
            activeSubscriptions: [],
            allPurchasedProductIdentifiers: [],
            latestExpirationDate: null,
            firstSeen: "2023-08-31T15:11:21.445Z",
            originalAppUserId: "mock-web-user-id",
            requestDate: "2023-08-31T15:11:21.445Z",
            allExpirationDates: {},
            allPurchaseDates: {},
            originalApplicationVersion: null,
            originalPurchaseDate: null,
            managementURL: null,
            nonSubscriptionTransactions: [],
            subscriptionsByProductIdentifier: {}
          };
          this.mockEmptyVirtualCurrencies = {
            all: {}
          };
        }
        configure(_configuration) {
          return this.mockNonReturningFunctionIfEnabled("configure");
        }
        parseAsWebPurchaseRedemption(_options) {
          return this.mockReturningFunctionIfEnabled("parseAsWebPurchaseRedemption", { webPurchaseRedemption: null });
        }
        redeemWebPurchase(_options) {
          return this.mockReturningFunctionIfEnabled("redeemWebPurchase", {
            result: WebPurchaseRedemptionResultType.INVALID_TOKEN
          });
        }
        setMockWebResults(options) {
          this.shouldMockWebResults = options.shouldMockWebResults;
          return Promise.resolve();
        }
        setSimulatesAskToBuyInSandbox(_simulatesAskToBuyInSandbox) {
          return this.mockNonReturningFunctionIfEnabled("setSimulatesAskToBuyInSandbox");
        }
        addCustomerInfoUpdateListener(_customerInfoUpdateListener) {
          return this.mockReturningFunctionIfEnabled("addCustomerInfoUpdateListener", "mock-callback-id");
        }
        removeCustomerInfoUpdateListener(_options) {
          return this.mockReturningFunctionIfEnabled("removeCustomerInfoUpdateListener", { wasRemoved: false });
        }
        addShouldPurchasePromoProductListener(_shouldPurchasePromoProductListener) {
          return this.mockReturningFunctionIfEnabled("addShouldPurchasePromoProductListener", "mock-callback-id");
        }
        removeShouldPurchasePromoProductListener(_listenerToRemove) {
          return this.mockReturningFunctionIfEnabled("removeShouldPurchasePromoProductListener", { wasRemoved: false });
        }
        getOfferings() {
          const mockOfferings = {
            all: {},
            current: null
          };
          return this.mockReturningFunctionIfEnabled("getOfferings", mockOfferings);
        }
        getCurrentOfferingForPlacement(_options) {
          const mockOffering = null;
          return this.mockReturningFunctionIfEnabled("getCurrentOfferingForPlacement", mockOffering);
        }
        syncAttributesAndOfferingsIfNeeded() {
          const mockOfferings = {
            all: {},
            current: null
          };
          return this.mockReturningFunctionIfEnabled("syncAttributesAndOfferingsIfNeeded", mockOfferings);
        }
        getProducts(_options) {
          const mockProducts = { products: [] };
          return this.mockReturningFunctionIfEnabled("getProducts", mockProducts);
        }
        purchaseStoreProduct(_options) {
          const mockPurchaseResult = {
            productIdentifier: _options.product.identifier,
            customerInfo: this.mockEmptyCustomerInfo,
            transaction: this.mockTransaction(_options.product.identifier)
          };
          return this.mockReturningFunctionIfEnabled("purchaseStoreProduct", mockPurchaseResult);
        }
        purchaseDiscountedProduct(_options) {
          const mockPurchaseResult = {
            productIdentifier: _options.product.identifier,
            customerInfo: this.mockEmptyCustomerInfo,
            transaction: this.mockTransaction(_options.product.identifier)
          };
          return this.mockReturningFunctionIfEnabled("purchaseDiscountedProduct", mockPurchaseResult);
        }
        purchasePackage(_options) {
          const mockPurchaseResult = {
            productIdentifier: _options.aPackage.product.identifier,
            customerInfo: this.mockEmptyCustomerInfo,
            transaction: this.mockTransaction(_options.aPackage.product.identifier)
          };
          return this.mockReturningFunctionIfEnabled("purchasePackage", mockPurchaseResult);
        }
        purchaseSubscriptionOption(_options) {
          const mockPurchaseResult = {
            productIdentifier: _options.subscriptionOption.productId,
            customerInfo: this.mockEmptyCustomerInfo,
            transaction: this.mockTransaction(_options.subscriptionOption.productId)
          };
          return this.mockReturningFunctionIfEnabled("purchaseSubscriptionOption", mockPurchaseResult);
        }
        purchaseDiscountedPackage(_options) {
          const mockPurchaseResult = {
            productIdentifier: _options.aPackage.product.identifier,
            customerInfo: this.mockEmptyCustomerInfo,
            transaction: this.mockTransaction(_options.aPackage.product.identifier)
          };
          return this.mockReturningFunctionIfEnabled("purchaseDiscountedPackage", mockPurchaseResult);
        }
        restorePurchases() {
          const mockResponse = { customerInfo: this.mockEmptyCustomerInfo };
          return this.mockReturningFunctionIfEnabled("restorePurchases", mockResponse);
        }
        recordPurchase(options) {
          const mockResponse = {
            transaction: this.mockTransaction(options.productID)
          };
          return this.mockReturningFunctionIfEnabled("recordPurchase", mockResponse);
        }
        getAppUserID() {
          return this.mockReturningFunctionIfEnabled("getAppUserID", {
            appUserID: "test-web-user-id"
          });
        }
        getStorefront() {
          return this.mockReturningFunctionIfEnabled("getStorefront", {
            countryCode: "USA"
          });
        }
        logIn(_appUserID) {
          const mockLogInResult = {
            customerInfo: this.mockEmptyCustomerInfo,
            created: false
          };
          return this.mockReturningFunctionIfEnabled("logIn", mockLogInResult);
        }
        logOut() {
          const mockResponse = { customerInfo: this.mockEmptyCustomerInfo };
          return this.mockReturningFunctionIfEnabled("logOut", mockResponse);
        }
        setLogLevel(_level) {
          return this.mockNonReturningFunctionIfEnabled("setLogLevel");
        }
        setLogHandler(_logHandler) {
          return this.mockNonReturningFunctionIfEnabled("setLogHandler");
        }
        getCustomerInfo() {
          const mockResponse = { customerInfo: this.mockEmptyCustomerInfo };
          return this.mockReturningFunctionIfEnabled("getCustomerInfo", mockResponse);
        }
        syncPurchases() {
          return this.mockNonReturningFunctionIfEnabled("syncPurchases");
        }
        syncObserverModeAmazonPurchase(_options) {
          return this.mockNonReturningFunctionIfEnabled("syncObserverModeAmazonPurchase");
        }
        syncAmazonPurchase(_options) {
          return this.mockNonReturningFunctionIfEnabled("syncAmazonPurchase");
        }
        enableAdServicesAttributionTokenCollection() {
          return this.mockNonReturningFunctionIfEnabled("enableAdServicesAttributionTokenCollection");
        }
        isAnonymous() {
          const mockResponse = { isAnonymous: false };
          return this.mockReturningFunctionIfEnabled("isAnonymous", mockResponse);
        }
        checkTrialOrIntroductoryPriceEligibility(_productIdentifiers) {
          return this.mockReturningFunctionIfEnabled("checkTrialOrIntroductoryPriceEligibility", {});
        }
        getPromotionalOffer(_options) {
          return this.mockReturningFunctionIfEnabled("getPromotionalOffer", void 0);
        }
        getEligibleWinBackOffersForProduct(_options) {
          return this.mockReturningFunctionIfEnabled("getEligibleWinBackOffersForProduct", { eligibleWinBackOffers: [] });
        }
        getEligibleWinBackOffersForPackage(_options) {
          return this.mockReturningFunctionIfEnabled("getEligibleWinBackOffersForPackage", { eligibleWinBackOffers: [] });
        }
        purchaseProductWithWinBackOffer(_options) {
          return this.mockReturningFunctionIfEnabled("purchaseProductWithWinBackOffer", void 0);
        }
        purchasePackageWithWinBackOffer(_options) {
          return this.mockReturningFunctionIfEnabled("purchasePackageWithWinBackOffer", void 0);
        }
        invalidateCustomerInfoCache() {
          return this.mockNonReturningFunctionIfEnabled("invalidateCustomerInfoCache");
        }
        presentCodeRedemptionSheet() {
          return this.mockNonReturningFunctionIfEnabled("presentCodeRedemptionSheet");
        }
        setAttributes(_attributes) {
          return this.mockNonReturningFunctionIfEnabled("setAttributes");
        }
        setEmail(_email) {
          return this.mockNonReturningFunctionIfEnabled("setEmail");
        }
        setPhoneNumber(_phoneNumber) {
          return this.mockNonReturningFunctionIfEnabled("setPhoneNumber");
        }
        setDisplayName(_displayName) {
          return this.mockNonReturningFunctionIfEnabled("setDisplayName");
        }
        setPushToken(_pushToken) {
          return this.mockNonReturningFunctionIfEnabled("setPushToken");
        }
        setProxyURL(_url) {
          return this.mockNonReturningFunctionIfEnabled("setProxyURL");
        }
        collectDeviceIdentifiers() {
          return this.mockNonReturningFunctionIfEnabled("collectDeviceIdentifiers");
        }
        setAdjustID(_adjustID) {
          return this.mockNonReturningFunctionIfEnabled("setAdjustID");
        }
        setAppsflyerID(_appsflyerID) {
          return this.mockNonReturningFunctionIfEnabled("setAppsflyerID");
        }
        setFBAnonymousID(_fbAnonymousID) {
          return this.mockNonReturningFunctionIfEnabled("setFBAnonymousID");
        }
        setMparticleID(_mparticleID) {
          return this.mockNonReturningFunctionIfEnabled("setMparticleID");
        }
        setCleverTapID(_cleverTapID) {
          return this.mockNonReturningFunctionIfEnabled("setCleverTapID");
        }
        setMixpanelDistinctID(_mixpanelDistinctID) {
          return this.mockNonReturningFunctionIfEnabled("setMixpanelDistinctID");
        }
        setFirebaseAppInstanceID(_firebaseAppInstanceID) {
          return this.mockNonReturningFunctionIfEnabled("setFirebaseAppInstanceID");
        }
        setOnesignalID(_onesignalID) {
          return this.mockNonReturningFunctionIfEnabled("setOnesignalID");
        }
        setOnesignalUserID(_onesignalUserID) {
          return this.mockNonReturningFunctionIfEnabled("setOnesignalUserID");
        }
        setSingularDeviceID(_singularDeviceID) {
          return this.mockNonReturningFunctionIfEnabled("setSingularDeviceID");
        }
        setAirshipChannelID(_airshipChannelID) {
          return this.mockNonReturningFunctionIfEnabled("setAirshipChannelID");
        }
        setMediaSource(_mediaSource) {
          return this.mockNonReturningFunctionIfEnabled("setMediaSource");
        }
        setCampaign(_campaign) {
          return this.mockNonReturningFunctionIfEnabled("setCampaign");
        }
        setAdGroup(_adGroup) {
          return this.mockNonReturningFunctionIfEnabled("setAdGroup");
        }
        setAd(_ad) {
          return this.mockNonReturningFunctionIfEnabled("setAd");
        }
        setKeyword(_keyword) {
          return this.mockNonReturningFunctionIfEnabled("setKeyword");
        }
        setCreative(_creative) {
          return this.mockNonReturningFunctionIfEnabled("setCreative");
        }
        canMakePayments(_features) {
          return this.mockReturningFunctionIfEnabled("canMakePayments", {
            canMakePayments: true
          });
        }
        beginRefundRequestForActiveEntitlement() {
          const mockResult = {
            refundRequestStatus: REFUND_REQUEST_STATUS.USER_CANCELLED
          };
          return this.mockReturningFunctionIfEnabled("beginRefundRequestForActiveEntitlement", mockResult);
        }
        beginRefundRequestForEntitlement(_entitlementInfo) {
          const mockResult = {
            refundRequestStatus: REFUND_REQUEST_STATUS.USER_CANCELLED
          };
          return this.mockReturningFunctionIfEnabled("beginRefundRequestForEntitlement", mockResult);
        }
        beginRefundRequestForProduct(_storeProduct) {
          const mockResult = {
            refundRequestStatus: REFUND_REQUEST_STATUS.USER_CANCELLED
          };
          return this.mockReturningFunctionIfEnabled("beginRefundRequestForProduct", mockResult);
        }
        showInAppMessages(_options) {
          return this.mockNonReturningFunctionIfEnabled("showInAppMessages");
        }
        isConfigured() {
          const mockResult = { isConfigured: true };
          return this.mockReturningFunctionIfEnabled("isConfigured", mockResult);
        }
        overridePreferredUILocale(_options) {
          return this.mockNonReturningFunctionIfEnabled("overridePreferredUILocale");
        }
        getVirtualCurrencies() {
          return this.mockReturningFunctionIfEnabled("getVirtualCurrencies", {
            virtualCurrencies: this.mockEmptyVirtualCurrencies
          });
        }
        invalidateVirtualCurrenciesCache() {
          return this.mockNonReturningFunctionIfEnabled("invalidateVirtualCurrenciesCache");
        }
        getCachedVirtualCurrencies() {
          return this.mockReturningFunctionIfEnabled("getCachedVirtualCurrencies", {
            cachedVirtualCurrencies: this.mockEmptyVirtualCurrencies
          });
        }
        trackCustomPaywallImpression(_options) {
          return this.mockNonReturningFunctionIfEnabled("trackCustomPaywallImpression");
        }
        mockTransaction(productIdentifier) {
          return {
            productIdentifier,
            purchaseDate: (/* @__PURE__ */ new Date()).toISOString(),
            transactionIdentifier: "",
            purchaseToken: null,
            originalJson: null,
            signature: null
          };
        }
        mockNonReturningFunctionIfEnabled(functionName) {
          if (!this.shouldMockWebResults) {
            return Promise.reject(this.webNotSupportedErrorMessage);
          }
          console.log(`${functionName} called on web with mocking enabled. No-op`);
          return Promise.resolve();
        }
        mockReturningFunctionIfEnabled(functionName, returnValue) {
          if (!this.shouldMockWebResults) {
            return Promise.reject(this.webNotSupportedErrorMessage);
          }
          console.log(`${functionName} called on web with mocking enabled. Returning mocked value`);
          return Promise.resolve(returnValue);
        }
      };
    }
  });

  // node_modules/@capacitor/local-notifications/dist/esm/web.js
  var web_exports7 = {};
  __export(web_exports7, {
    LocalNotificationsWeb: () => LocalNotificationsWeb
  });
  var LocalNotificationsWeb;
  var init_web7 = __esm({
    "node_modules/@capacitor/local-notifications/dist/esm/web.js"() {
      init_dist();
      LocalNotificationsWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.pending = [];
          this.deliveredNotifications = [];
          this.hasNotificationSupport = () => {
            if (!("Notification" in window) || !Notification.requestPermission) {
              return false;
            }
            if (Notification.permission !== "granted") {
              try {
                new Notification("");
              } catch (e) {
                if (e instanceof Error && e.name === "TypeError") {
                  return false;
                }
              }
            }
            return true;
          };
        }
        async getDeliveredNotifications() {
          const deliveredSchemas = [];
          for (const notification of this.deliveredNotifications) {
            const deliveredSchema = {
              title: notification.title,
              id: parseInt(notification.tag),
              body: notification.body
            };
            deliveredSchemas.push(deliveredSchema);
          }
          return {
            notifications: deliveredSchemas
          };
        }
        async removeDeliveredNotifications(delivered) {
          for (const toRemove of delivered.notifications) {
            const found = this.deliveredNotifications.find((n2) => n2.tag === String(toRemove.id));
            found === null || found === void 0 ? void 0 : found.close();
            this.deliveredNotifications = this.deliveredNotifications.filter(() => !found);
          }
        }
        async removeDeliveredNotificationsById(options) {
          for (const id2 of options.ids) {
            const found = this.deliveredNotifications.find((n2) => n2.tag === String(id2));
            found === null || found === void 0 ? void 0 : found.close();
            this.deliveredNotifications = this.deliveredNotifications.filter((n2) => n2 !== found);
          }
        }
        async removeAllDeliveredNotifications() {
          for (const notification of this.deliveredNotifications) {
            notification.close();
          }
          this.deliveredNotifications = [];
        }
        async getByIds(options) {
          const ids = options.ids.map((id2) => String(id2));
          const scheduled = this.pending.filter((n2) => ids.includes(String(n2.id)));
          const delivered = this.deliveredNotifications.filter((n2) => ids.includes(n2.tag)).map((n2) => this.deliveredToSchema(n2));
          return { notifications: [...scheduled, ...delivered] };
        }
        async getAll(options) {
          const scheduled = [...this.pending];
          const delivered = this.deliveredNotifications.map((n2) => this.deliveredToSchema(n2));
          if ((options === null || options === void 0 ? void 0 : options.state) === "SCHEDULED") {
            return { notifications: scheduled };
          }
          if ((options === null || options === void 0 ? void 0 : options.state) === "TRIGGERED") {
            return { notifications: delivered };
          }
          return { notifications: [...scheduled, ...delivered] };
        }
        deliveredToSchema(notification) {
          return {
            title: notification.title,
            id: parseInt(notification.tag),
            body: notification.body
          };
        }
        async createChannel() {
          throw this.unimplemented("Not implemented on web.");
        }
        async deleteChannel() {
          throw this.unimplemented("Not implemented on web.");
        }
        async listChannels() {
          throw this.unimplemented("Not implemented on web.");
        }
        async schedule(options) {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          for (const notification of options.notifications) {
            this.sendNotification(notification);
          }
          return {
            notifications: options.notifications.map((notification) => ({
              id: notification.id
            }))
          };
        }
        async update(options) {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const updated = [];
          for (const notification of options.notifications) {
            const index = this.pending.findIndex((n2) => n2.id === notification.id);
            if (index === -1) {
              continue;
            }
            this.pending.splice(index, 1);
            this.sendNotification(notification);
            updated.push(notification);
          }
          return {
            notifications: updated.map((notification) => ({ id: notification.id }))
          };
        }
        async getPending() {
          return {
            notifications: this.pending
          };
        }
        async cancelAll() {
          this.pending = [];
        }
        async registerActionTypes() {
          throw this.unimplemented("Not implemented on web.");
        }
        async cancel(pending) {
          this.pending = this.pending.filter((notification) => !pending.notifications.find((n2) => n2.id === notification.id));
        }
        async areEnabled() {
          const { display } = await this.checkPermissions();
          return {
            value: display === "granted"
          };
        }
        async changeExactNotificationSetting() {
          throw this.unimplemented("Not implemented on web.");
        }
        async checkExactNotificationSetting() {
          throw this.unimplemented("Not implemented on web.");
        }
        async requestPermissions() {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const display = this.transformNotificationPermission(await Notification.requestPermission());
          return { display };
        }
        async checkPermissions() {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const display = this.transformNotificationPermission(Notification.permission);
          return { display };
        }
        transformNotificationPermission(permission) {
          switch (permission) {
            case "granted":
              return "granted";
            case "denied":
              return "denied";
            default:
              return "prompt";
          }
        }
        sendPending() {
          var _a;
          const toRemove = [];
          const now = (/* @__PURE__ */ new Date()).getTime();
          for (const notification of this.pending) {
            if (((_a = notification.schedule) === null || _a === void 0 ? void 0 : _a.at) && notification.schedule.at.getTime() <= now) {
              this.buildNotification(notification);
              toRemove.push(notification);
            }
          }
          this.pending = this.pending.filter((notification) => !toRemove.find((n2) => n2 === notification));
        }
        sendNotification(notification) {
          var _a;
          if ((_a = notification.schedule) === null || _a === void 0 ? void 0 : _a.at) {
            const diff = notification.schedule.at.getTime() - (/* @__PURE__ */ new Date()).getTime();
            this.pending.push(notification);
            setTimeout(() => {
              this.sendPending();
            }, diff);
            return;
          }
          this.buildNotification(notification);
        }
        buildNotification(notification) {
          const localNotification = new Notification(notification.title, {
            body: notification.body,
            tag: String(notification.id)
          });
          localNotification.addEventListener("click", this.onClick.bind(this, notification), false);
          localNotification.addEventListener("show", this.onShow.bind(this, notification), false);
          localNotification.addEventListener("close", () => {
            this.deliveredNotifications = this.deliveredNotifications.filter(() => !this);
          }, false);
          this.deliveredNotifications.push(localNotification);
          return localNotification;
        }
        onClick(notification) {
          const data = {
            actionId: "tap",
            notification
          };
          this.notifyListeners("localNotificationActionPerformed", data);
        }
        onShow(notification) {
          this.notifyListeners("localNotificationReceived", notification);
        }
      };
    }
  });

  // src/native.js
  init_dist();

  // node_modules/@capacitor/preferences/dist/esm/index.js
  init_dist();
  var Preferences = registerPlugin("Preferences", {
    web: () => Promise.resolve().then(() => (init_web(), web_exports)).then((m) => new m.PreferencesWeb())
  });

  // node_modules/@capacitor/filesystem/dist/esm/index.js
  init_dist();

  // node_modules/@capacitor/synapse/dist/synapse.mjs
  function s(t) {
    t.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(e, n2) {
          return new Proxy({}, {
            get(w, o) {
              return (c, p, r) => {
                const i = t.Capacitor.Plugins[n2];
                if (i === void 0) {
                  r(new Error(`Capacitor plugin ${n2} not found`));
                  return;
                }
                if (typeof i[o] != "function") {
                  r(new Error(`Method ${o} not found in Capacitor plugin ${n2}`));
                  return;
                }
                (async () => {
                  try {
                    const a = await i[o](c);
                    p(a);
                  } catch (a) {
                    r(a);
                  }
                })();
              };
            }
          });
        }
      }
    );
  }
  function u(t) {
    t.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(e, n2) {
          return t.cordova.plugins[n2];
        }
      }
    );
  }
  function f(t = false) {
    typeof window > "u" || (window.CapacitorUtils = window.CapacitorUtils || {}, window.Capacitor !== void 0 && !t ? s(window) : window.cordova !== void 0 && u(window));
  }

  // node_modules/@capacitor/filesystem/dist/esm/index.js
  init_definitions();
  var Filesystem = registerPlugin("Filesystem", {
    web: () => Promise.resolve().then(() => (init_web2(), web_exports2)).then((m) => new m.FilesystemWeb())
  });
  f();

  // node_modules/@capacitor/share/dist/esm/index.js
  init_dist();
  var Share = registerPlugin("Share", {
    web: () => Promise.resolve().then(() => (init_web3(), web_exports3)).then((m) => new m.ShareWeb())
  });

  // node_modules/@capacitor/app/dist/esm/index.js
  init_dist();
  var App = registerPlugin("App", {
    web: () => Promise.resolve().then(() => (init_web4(), web_exports4)).then((m) => new m.AppWeb())
  });

  // node_modules/@capacitor/splash-screen/dist/esm/index.js
  init_dist();
  var SplashScreen = registerPlugin("SplashScreen", {
    web: () => Promise.resolve().then(() => (init_web5(), web_exports5)).then((m) => new m.SplashScreenWeb())
  });

  // src/config.js
  var config_default = {
    SUPABASE_URL: "",
    SUPABASE_ANON_KEY: "",
    PRIVACY_URL: "about/privacy.html",
    TERMS_URL: "about/terms.html",
    SUPPORT_EMAIL: "",
    SITE_URL: "",
    REVENUECAT_IOS_KEY: "",
    REVENUECAT_ANDROID_KEY: "",
    APP_STORE_URL: "",
    PLAY_STORE_URL: "",
    DEMO: false
  };

  // src/merge.js
  var S = (v) => JSON.stringify(v);
  var isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
  var idList = (v) => Array.isArray(v) && v.every((x) => isObj(x) && x.id != null);
  function merge3(base, local2, remote) {
    if (S(local2) === S(base)) return remote;
    if (S(remote) === S(base) || S(local2) === S(remote)) return local2;
    if (idList(local2) && idList(remote) && (base == null || idList(base))) return mergeList(base || [], local2, remote);
    if (isObj(local2) && isObj(remote)) {
      const b = isObj(base) ? base : {}, out = {};
      for (const k of /* @__PURE__ */ new Set([...Object.keys(remote), ...Object.keys(local2)])) {
        const inL = k in local2, inR = k in remote, inB = k in b;
        if (inL && inR) out[k] = merge3(b[k], local2[k], remote[k]);
        else if (inL) {
          if (!(inB && S(local2[k]) === S(b[k]))) out[k] = local2[k];
        } else if (inR) {
          if (!(inB && S(remote[k]) === S(b[k]))) out[k] = remote[k];
        }
      }
      return out;
    }
    return local2;
  }
  function mergeList(base, local2, remote) {
    const B = new Map(base.map((x) => [String(x.id), x])), L2 = new Map(local2.map((x) => [String(x.id), x])), R = new Map(remote.map((x) => [String(x.id), x]));
    const out = [], seen = /* @__PURE__ */ new Set();
    const pick = (id2) => {
      const b = B.get(id2), l = L2.get(id2), r = R.get(id2);
      if (l && r) return merge3(b, l, r);
      if (l) return b && S(l) === S(b) ? void 0 : l;
      if (r) return b && S(r) === S(b) ? void 0 : r;
    };
    for (const x of remote) {
      const id2 = String(x.id);
      seen.add(id2);
      const v = pick(id2);
      if (v !== void 0) out.push(v);
    }
    for (const x of local2) {
      const id2 = String(x.id);
      if (seen.has(id2)) continue;
      seen.add(id2);
      const v = pick(id2);
      if (v !== void 0) out.push(v);
    }
    return out;
  }

  // src/plus/core.js
  init_dist();
  var NATIVE = Capacitor.isNativePlatform();
  var PLATFORM = Capacitor.getPlatform();
  var H = () => window.__hub;
  var S2 = () => window.__hub.S;
  var esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var uid = () => Math.random().toString(36).slice(2, 10);
  var pad = (n2) => String(n2).padStart(2, "0");
  var dstr = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  var today = () => {
    const t = /* @__PURE__ */ new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  };
  var parseD = (s2) => {
    const p = String(s2 || "").split("-").map(Number);
    return p.length === 3 && p[0] ? new Date(p[0], p[1] - 1, p[2]) : null;
  };
  var addDays = (d, n2) => {
    const x = new Date(d);
    x.setDate(x.getDate() + n2);
    return x;
  };
  var daysBetween = (a, b) => Math.round((b - a) / 864e5);
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var fmtD = (d) => MON[d.getMonth()] + " " + d.getDate();
  var money = (n2) => {
    const v = +n2 || 0;
    return (v < 0 ? "-$" : "$") + Math.abs(v).toLocaleString(void 0, v % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 });
  };
  var num = (v) => {
    const n2 = parseFloat(v);
    return isFinite(n2) ? n2 : 0;
  };
  function PX() {
    const s2 = S2();
    s2.px = s2.px || {};
    const p = s2.px;
    p.members = Array.isArray(p.members) ? p.members : [];
    p.info = p.info || {};
    p.owners = p.owners || {};
    p.yearly = Array.isArray(p.yearly) ? p.yearly : [];
    p.checkins = Array.isArray(p.checkins) ? p.checkins : [];
    p.setup = p.setup || {};
    p.feeds = Array.isArray(p.feeds) ? p.feeds : [];
    p.journal = Array.isArray(p.journal) ? p.journal : [];
    p.care = Array.isArray(p.care) ? p.care : [];
    p.upkeep = Array.isArray(p.upkeep) ? p.upkeep : [];
    p.shares = Array.isArray(p.shares) ? p.shares : [];
    p.notif = p.notif || {};
    return p;
  }
  var commit = () => H().commit();
  var render = () => H().render();
  var sheet = (html, label, done, lead) => H().openSheet(html, label, done, lead);
  var close = () => H().closeForm();
  var act = (name, fn) => {
    H().A[name] = fn;
  };
  async function local(k, d) {
    try {
      const { value } = await Preferences.get({ key: "px." + k });
      return value == null ? d : JSON.parse(value);
    } catch (e) {
      return d;
    }
  }
  var setLocal = (k, v) => Preferences.set({ key: "px." + k, value: JSON.stringify(v) });
  function toast(msg) {
    let t = document.getElementById("pxtoast");
    if (!t) {
      t = document.createElement("div");
      t.id = "pxtoast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(t._h);
    t._h = setTimeout(() => t.hidden = true, 2600);
  }
  async function sha256(s2) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s2));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  var memberName = (id2) => (PX().members.find((m) => m.id === id2) || {}).name || "";
  var memberOpts = (blank = "Not set") => [["", blank], ...PX().members.map((m) => [m.id, m.name])];

  // node_modules/@revenuecat/purchases-capacitor/dist/esm/index.js
  init_dist();
  init_dist2();

  // node_modules/@revenuecat/purchases-capacitor/dist/esm/definitions.js
  init_dist2();

  // node_modules/@revenuecat/purchases-capacitor/dist/esm/index.js
  var nativePlugin = registerPlugin("Purchases", {
    web: () => Promise.resolve().then(() => (init_web6(), web_exports6)).then((m) => new m.PurchasesWeb())
  });
  function normalizeRejection(result) {
    if (!(result instanceof Promise)) {
      return result;
    }
    const normalized = result.then(void 0, (error) => {
      throw normalizePurchasesError(error);
    });
    const remove = result.remove;
    if (typeof remove === "function") {
      normalized.remove = remove;
    }
    return normalized;
  }
  function normalizeRedemptionError(result) {
    if (!(result instanceof Promise)) {
      return result;
    }
    return result.then((redemption) => {
      normalizePurchasesError(redemption === null || redemption === void 0 ? void 0 : redemption.error);
      return redemption;
    });
  }
  function getNativeTrackCustomPaywallImpressionOptions(options) {
    var _a;
    const offering = options === null || options === void 0 ? void 0 : options.offering;
    const nativeOptions = {};
    if ((options === null || options === void 0 ? void 0 : options.paywallId) != null) {
      nativeOptions.paywallId = options.paywallId;
    }
    if (offering != null) {
      nativeOptions.offeringId = offering.identifier;
      const presentedOfferingContext = (_a = offering.availablePackages[0]) === null || _a === void 0 ? void 0 : _a.presentedOfferingContext;
      if (presentedOfferingContext != null) {
        nativeOptions.presentedOfferingContext = presentedOfferingContext;
      }
    } else if ((options === null || options === void 0 ? void 0 : options.offeringId) != null) {
      nativeOptions.offeringId = options.offeringId;
    }
    return nativeOptions;
  }
  function toNativeArgs(prop, args) {
    if (prop !== "trackCustomPaywallImpression") {
      return args;
    }
    return [getNativeTrackCustomPaywallImpressionOptions(args[0])];
  }
  var Purchases = new Proxy(nativePlugin, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (typeof value !== "function") {
        return value;
      }
      return new Proxy(value, {
        apply: (method, _thisArg, args) => {
          const result = normalizeRejection(Reflect.apply(method, target, toNativeArgs(prop, args)));
          return prop === "redeemWebPurchase" ? normalizeRedemptionError(result) : result;
        }
      });
    }
  });

  // src/plus/launch.js
  var LAUNCH = {
    // add-on apps people can see and use
    packs: ["subs", "track"],
    // tracker templates offered (the Trackers add-on is shown as "Workouts & Body")
    trackers: ["lifts", "body"],
    // core sections held back for a later paid add-on
    // (Helpers sign-up links need the online service, which the first release doesn't depend on)
    hiddenCore: ["mortgage", "helpers"],
    // "Who's using this?" choices offered during setup
    familyTypes: ["couple", "empty", "movers", "military", "rural", "fitness", "homeowner"],
    // the old "Who's using this?" life-type picker (hidden for launch; setup asks what you want help with instead)
    profile: false,
    // whether setup asks which household members are children
    kids: false,
    // display names for this release
    names: { track: "Workouts & Body" },
    blurbs: { track: "Your lifts with personal records, cardio, weigh-ins, body measurements and private progress photos." }
  };
  var offered = (k) => LAUNCH.packs.includes(k);

  // src/plus/plans.js
  var TRIAL_DAYS = 30;
  var PLANS = {
    plus: {
      name: "Household Plus",
      blurb: "Magic Import, thinking ahead, money check-ins, handover guide, calendar sync",
      m: { id: "hh_plus_monthly", price: "$6.99" },
      y: { id: "hh_plus_yearly", price: "$59.99", note: "Save 28%" }
    },
    complete: {
      name: "Household Complete",
      blurb: "Everything in Plus, plus every add-on pack, now and later",
      m: { id: "hh_complete_monthly", price: "$9.99" },
      y: { id: "hh_complete_yearly", price: "$84.99", note: "Save 29%" }
    }
  };
  var ALL_PACKS = [
    { k: "accounts", name: "Accounts & Net Worth", id: "hh_pack_accounts", price: "$6.99", blurb: "Every account \u2014 yours, mine and ours \u2014 with your net worth and how it\u2019s changing." },
    { k: "invest", name: "Investments", id: "hh_pack_invest", price: "$6.99", blurb: "Track 401(k)s, IRAs, brokerage, HSA and kids\u2019 529 college funds, with goals and monthly updates." },
    { k: "rentals", name: "Rental Properties", price: "$39.99 / year", m: { id: "hh_rentals_monthly", price: "$4.99" }, y: { id: "hh_rentals_yearly", price: "$39.99" }, blurb: "For landlords: rent tracking, leases, repairs and vendors, and a tax-time summary by Schedule E category." },
    { k: "chores", name: "Chores & Allowance", id: "hh_pack_chores", price: "$6.99", blurb: "Kids\u2019 daily chores with check-offs, what each one earns, and allowance saved up and paid out." },
    { k: "health", name: "Family Health", id: "hh_pack_health", price: "$6.99", blurb: "Allergies, medicines, doctors, vaccines and checkup reminders for everyone in the family." },
    { k: "coparent", name: "Co-Parenting", id: "hh_pack_coparent", price: "$6.99", blurb: "Custody schedule (week on/off, 2-2-3 and more), handoff notes and shared expenses \u2014 who owes what." },
    { k: "pets", name: "Pets", id: "hh_pack_pets", price: "$6.99", blurb: "Food, medicine, vet and vaccine due dates for every pet, with reminders." },
    { k: "cars", name: "Vehicles", id: "hh_pack_cars", price: "$6.99", blurb: "Oil changes and service by date or miles, registration and insurance renewals, and service history." },
    { k: "trips", name: "Trips", id: "hh_pack_trips", price: "$6.99", blurb: "Trip dates on the calendar, budget, bookings and packing lists for the whole family." },
    { k: "subs", name: "Subscriptions", id: "hh_pack_subs", price: "$6.99", blurb: "Every subscription in one place: what they cost together, what renews next, and what to cancel." },
    { k: "track", name: "Trackers", id: "hh_pack_track", price: "$6.99", blurb: "Quick logs for baby, sick days, symptoms, therapy, driving hours, homeschool hours, lifts, calls and claims \u2014 or make your own." },
    { k: "papers", name: "Papers", id: "hh_pack_papers", price: "$6.99", blurb: "Where every important paper is, reminders before anything expires, and the family emergency binder." },
    { k: "school", name: "School", id: "hh_pack_school", price: "$6.99", blurb: "Each kid\u2019s school details, forms and deadlines, IEP/504 plans and meeting notes, and college applications." },
    { k: "student", name: "Student Planner", id: "hh_pack_student", price: "$4.99", blurb: "Classes, assignments, tests, grades and GPA, and a study timer." },
    { k: "teacher", name: "Teacher Planner", id: "hh_pack_teacher", price: "$6.99", blurb: "Weekly lesson plans by class period, grading to-dos, a parent contact log and classroom spending." },
    { k: "people", name: "People", id: "hh_pack_people", price: "$4.99", blurb: "Everyone your family depends on \u2014 teachers, doctors, caseworkers, sitters, who can pick up the kids, base contacts \u2014 one tap to call, with their local time." },
    { k: "supplies", name: "Supplies", id: "hh_pack_supplies", price: "$4.99", blurb: "Diapers, formula, medical and therapy supplies, pet food and filters \u2014 a heads-up before you run out." },
    { k: "grow", name: "Growing Up", id: "hh_pack_grow", price: "$4.99", blurb: "Each kid\u2019s sizes to share with grandparents, plus artwork, firsts and the funny things they say." },
    { k: "teen", name: "Teens", id: "hh_pack_teen", price: "$4.99", blurb: "Agreements for curfew, phones and driving, first jobs and paychecks with a savings goal, and scholarships." },
    { k: "vault", name: "Private Vault", id: "hh_pack_vault", price: "$6.99", blurb: "A passcode-locked notebook kept only on this phone \u2014 never synced or shared. Expenses, communication and notes, with a record for your lawyer." },
    { k: "journal", name: "Journal", id: "hh_pack_journal", price: "$6.99", blurb: "Daily prompts, mood, gratitude and a memory journal that ties to your calendar." },
    { k: "care", name: "Mom & Dad Care", id: "hh_pack_care", price: "$6.99", blurb: "For caring for an aging parent: medications, appointments, contacts and bills you cover, shared with siblings." },
    { k: "upkeep", name: "House Book", id: "hh_pack_upkeep", price: "$6.99", blurb: "Everything about your home: what you bought and its warranty, repairs, renovations, paint colors, maintenance reminders and home value \u2014 with exports for a buyer, taxes and insurance." }
  ];
  var PACKS = ALL_PACKS.filter((p) => offered(p.k)).map((p) => ({ ...p, name: LAUNCH.names[p.k] || p.name, blurb: LAUNCH.blurbs[p.k] || p.blurb }));
  var packIds = (p) => [p.id, p.m && p.m.id, p.y && p.y.id].filter(Boolean);
  var FEATURES = [
    ["Shared calendar, dates and gift lists", 1, 1, 1],
    ["Lists, meals, recipes and grocery lists", 1, 1, 1],
    ["Bills, budget and safe-to-spend", 1, 1, 1],
    ["Household sharing on every phone", 1, 1, 1],
    ["Import calendars, bills and birthdays", 1, 1, 1],
    ["Wishlist links and social cards", 1, 1, 1],
    ["Magic Import: photos, screenshots, receipts", 0, 1, 1],
    ["Thinking ahead and morning brief", 0, 1, 1],
    ["Weekly money check-in", 0, 1, 1],
    ["Handover guide", 0, 1, 1],
    ["Live calendar sync (Cozi, Google, school)", 0, 1, 1],
    ["Every add-on app", 0, 0, 1]
  ];
  var KEY = () => PLATFORM === "ios" ? config_default.REVENUECAT_IOS_KEY : PLATFORM === "android" ? config_default.REVENUECAT_ANDROID_KEY : "";
  var TEST_MODE = () => !(NATIVE && KEY());
  var ent = { plus: false, complete: false, packs: {} };
  var offerings = null;
  var rcReady = false;
  var appUserId = "";
  async function identity() {
    const id2 = window.__hubIdentity ? window.__hubIdentity() : { mode: "local" };
    if (id2.mode === "shared" && id2.code) return "hh_" + (await sha256(id2.code.replace(/[^A-Z0-9]/gi, "").toUpperCase())).slice(0, 40);
    let dev = await local("device", "");
    if (!dev) {
      dev = "dv_" + crypto.getRandomValues(new Uint32Array(4)).join("");
      await setLocal("device", dev);
    }
    return dev;
  }
  var userId = () => appUserId;
  function trialInfo() {
    const p = PX();
    if (!p.trialStart) return { start: dstr(today()), left: TRIAL_DAYS, active: true };
    const left2 = TRIAL_DAYS - daysBetween(parseD(p.trialStart), today());
    return { start: p.trialStart, left: Math.max(0, left2), active: left2 > 0 };
  }
  var paid = () => ent.plus || ent.complete;
  var isPlus = () => paid() || trialInfo().active;
  var hasPack = (k) => ent.complete || !!ent.packs[k];
  var entitlements = () => ({ ...ent, trial: trialInfo() });
  function fromCustomerInfo(ci) {
    const a = ci && ci.entitlements && ci.entitlements.active || {};
    ent = { plus: !!a.plus, complete: !!a.complete, packs: Object.fromEntries(PACKS.map((p) => [p.k, !!a["pack_" + p.k]])) };
    setLocal("ent", ent);
    try {
      render();
    } catch (e) {
    }
  }
  async function initPurchases() {
    appUserId = await identity();
    ent = await local(TEST_MODE() ? "testEnt" : "ent", ent);
    if (TEST_MODE()) return;
    try {
      await Purchases.configure({ apiKey: KEY(), appUserID: appUserId });
      rcReady = true;
      await Purchases.addCustomerInfoUpdateListener(fromCustomerInfo);
      const { customerInfo } = await Purchases.getCustomerInfo();
      fromCustomerInfo(customerInfo);
      const code = PX().creator || await local("creator", "");
      if (code) Purchases.setAttributes({ attributes: { creator_code: code } }).catch(() => {
      });
    } catch (e) {
      console.warn("purchases", e);
    }
  }
  async function loadOfferings() {
    if (offerings || !rcReady) return offerings;
    try {
      offerings = await Purchases.getOfferings();
    } catch (e) {
      offerings = null;
    }
    return offerings;
  }
  function findPackage(productId) {
    const all = offerings && offerings.all ? Object.values(offerings.all) : [];
    for (const o of all) for (const p of o.availablePackages || []) if (p.product && p.product.identifier === productId) return p;
    return null;
  }
  async function priceOf(productId, fallback) {
    if (TEST_MODE()) return fallback;
    await loadOfferings();
    const p = findPackage(productId);
    return p ? p.product.priceString : fallback;
  }
  async function buy(productId) {
    if (TEST_MODE()) {
      if (productId.includes("complete")) ent.complete = true;
      else if (/^hh_plus_/.test(productId)) ent.plus = true;
      for (const p of PACKS) if (packIds(p).includes(productId)) ent.packs[p.k] = true;
      await setLocal("testEnt", ent);
      toast("Test purchase \u2014 no charge");
      render();
      return true;
    }
    try {
      await loadOfferings();
      const pkg = findPackage(productId);
      if (pkg) {
        const r2 = await Purchases.purchasePackage({ aPackage: pkg });
        fromCustomerInfo(r2.customerInfo);
        return true;
      }
      const { products } = await Purchases.getProducts({ productIdentifiers: [productId], type: PRODUCT_CATEGORY.NON_SUBSCRIPTION });
      if (!products || !products.length) throw new Error("This item isn\u2019t available in the store yet.");
      const r = await Purchases.purchaseStoreProduct({ product: products[0] });
      fromCustomerInfo(r.customerInfo);
      return true;
    } catch (e) {
      if (e && (e.userCancelled || e.code === "1" || /cancel/i.test(e.message || ""))) return false;
      toast(e && e.message || "The purchase didn\u2019t go through.");
      return false;
    }
  }
  async function restore() {
    if (TEST_MODE()) {
      toast("Test mode: nothing to restore");
      return;
    }
    try {
      const { customerInfo } = await Purchases.restorePurchases();
      fromCustomerInfo(customerInfo);
      toast(paid() ? "Purchases restored" : "No purchases found for this Apple or Google account");
    } catch (e) {
      toast("Couldn\u2019t restore right now. Try again.");
    }
  }
  async function manageSubscription() {
    if (TEST_MODE()) {
      ent = { plus: false, complete: false, packs: {} };
      await setLocal("testEnt", ent);
      toast("Test mode: purchases cleared");
      render();
      return;
    }
    window.open(PLATFORM === "ios" ? "https://apps.apple.com/account/subscriptions" : "https://play.google.com/store/account/subscriptions", "_blank");
  }
  async function setCreator(code) {
    code = String(code || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 24);
    PX().creator = code;
    commit();
    await setLocal("creator", code);
    if (rcReady && code) Purchases.setAttributes({ attributes: { creator_code: code } }).catch(() => {
    });
    try {
      window.__pxRecordAttr && window.__pxRecordAttr(code);
    } catch (e) {
    }
    return code;
  }
  async function plansSheet(reason) {
    const t = trialInfo();
    const cur = ent.complete ? "complete" : ent.plus ? "plus" : "";
    const [pm, py, cm, cy] = await Promise.all([priceOf(PLANS.plus.m.id, PLANS.plus.m.price), priceOf(PLANS.plus.y.id, PLANS.plus.y.price), priceOf(PLANS.complete.m.id, PLANS.complete.m.price), priceOf(PLANS.complete.y.id, PLANS.complete.y.price)]);
    const packPrices = await Promise.all(PACKS.map((p) => p.y ? priceOf(p.y.id, p.y.price).then((x) => x + " / year") : priceOf(p.id, p.price)));
    const plan = (k, m, y) => `<div class="pxplan ${k === "complete" ? "best" : ""}">${k === "complete" ? '<span class="pxbadge">Best value</span>' : ""}<h3>${esc(PLANS[k].name)}</h3><p class="sub">${esc(PLANS[k].blurb)}</p>
    ${cur === k ? '<p class="tag">Your plan</p>' : `<div class="pxbuy"><button class="btn pri" data-act="pxBuy" data-id="${PLANS[k].y.id}"><b>${esc(y)}</b>&nbsp;/ year</button><button class="btn" data-act="pxBuy" data-id="${PLANS[k].m.id}">${esc(m)} / month</button></div><p class="sub small">${PLANS[k].y.note} with yearly</p>`}</div>`;
    sheet(`<h2>Plans</h2>
    ${reason ? `<p class="note">${esc(reason)}</p>` : ""}
    <p class="sub" style="margin-top:6px">${cur ? "Thank you for supporting Household Hub." : t.active ? `Your household has <b>${t.left} day${t.left === 1 ? "" : "s"}</b> of Plus free. No card needed.` : "Your free trial has ended. Everything you added is still here."} One plan covers everyone in your household.</p>
    ${plan("plus", pm, py)}${plan("complete", cm, cy)}
    <h3 style="margin-top:18px">Compare</h3>
    <div class="pxcmp" role="table"><div class="r h" role="row"><span role="columnheader"></span><span role="columnheader">Free</span><span role="columnheader">Plus</span><span role="columnheader">Complete</span></div>
    ${FEATURES.map(([l, a, b, c]) => `<div class="r" role="row"><span role="cell">${esc(l)}</span>${[a, b, c].map((x) => `<span role="cell" aria-label="${x ? "Included" : "Not included"}">${x ? "\u2713" : "\u2013"}</span>`).join("")}</div>`).join("")}</div>
    <h3 style="margin-top:18px">Add-on apps</h3><p class="sub">Most packs are buy once, keep forever; Rental Properties is a subscription. All are included in Complete.</p>
    ${PACKS.map((p, i) => `<div class="item pxpack"><div class="grow"><b>${esc(p.name)}</b><p class="sub">${esc(p.blurb)}</p></div>${hasPack(p.k) ? '<span class="tag">Owned</span>' : `<button class="btn sm" data-act="pxBuy" data-id="${p.y ? p.y.id : p.id}">${esc(packPrices[i])}</button>${p.m ? `<button class="btn sm" data-act="pxBuy" data-id="${p.m.id}">${esc(p.m.price)} / mo</button>` : ""}`}</div>`).join("")}
    <div class="row" style="margin-top:16px"><button class="btn link sm" data-act="pxRestore">Restore purchases</button><button class="btn link sm" data-act="pxCreator">Have a creator code?</button>${cur ? '<button class="btn link sm" data-act="pxManage">Manage subscription</button>' : ""}</div>
    <p class="sub small" style="margin-top:10px">Subscriptions renew automatically until cancelled in your ${PLATFORM === "android" ? "Google Play" : "Apple"} account settings at least 24 hours before the end of the period. ${config_default.TERMS_URL ? `<a href="${esc(config_default.TERMS_URL)}" target="_blank" rel="noopener">Terms of Use</a>` : ""} ${config_default.PRIVACY_URL ? ` \xB7 <a href="${esc(config_default.PRIVACY_URL)}" target="_blank" rel="noopener">Privacy Policy</a>` : ""}</p>
    ${TEST_MODE() ? '<p class="pxtest">TEST MODE \u2014 store keys not set, purchases are simulated and free.</p>' : ""}`, "Plans");
  }
  function needPlus(what) {
    if (isPlus()) return true;
    plansSheet(`${what} is part of Household Plus.`);
    return false;
  }
  function registerPlanActions() {
    act("pxPlans", () => plansSheet());
    act("pxBuy", async (id2) => {
      const ok = await buy(id2);
      if (ok) {
        close();
        toast("Unlocked \u2014 thank you!");
        render();
      }
    });
    act("pxRestore", () => restore());
    act("pxManage", () => manageSubscription());
    act("pxCreator", () => window.__hub.openForm({ title: "Creator code", note: "Heard about us from a creator? Enter their code so they get credit.", fields: [{ k: "c", label: "Code", value: PX().creator || "", ph: "e.g. JESSICA10", req: 1 }], onSave: (v) => {
      setCreator(v.c).then((c) => toast(c ? "Thanks! " + c + " gets the credit." : "Code cleared"));
    } }));
  }

  // src/plus/importer.js
  init_dist();
  function unfold(text) {
    return String(text).replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "");
  }
  function icsVal(v) {
    return v.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1").trim();
  }
  function icsDate(prop) {
    const [params, raw] = [prop.params, prop.value];
    const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/.exec(raw);
    if (!m) return null;
    const allDay = /VALUE=DATE(?!-)/i.test(params) || !m[4];
    if (allDay) return { date: new Date(+m[1], +m[2] - 1, +m[3]), allDay: true, time: null };
    let d;
    if (m[7]) d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
    else d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
    return { date: new Date(d.getFullYear(), d.getMonth(), d.getDate()), allDay: false, time: String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") };
  }
  var shortTime = (t) => {
    if (!t) return "";
    let [h, m] = t.split(":").map(Number);
    const ap = h >= 12 ? "pm" : "am";
    h = h % 12 || 12;
    return h + (m ? ":" + String(m).padStart(2, "0") : "") + (ap === "pm" ? "" : "am");
  };
  function parseICS(text) {
    const lines = unfold(text).split("\n");
    const out = [];
    let cur = null;
    for (const line of lines) {
      if (/^BEGIN:VEVENT/i.test(line)) {
        cur = {};
        continue;
      }
      if (/^END:VEVENT/i.test(line)) {
        if (cur) out.push(cur);
        cur = null;
        continue;
      }
      if (!cur) continue;
      const i = line.indexOf(":");
      if (i < 0) continue;
      const head = line.slice(0, i), value = line.slice(i + 1);
      const [name, ...ps] = head.split(";");
      cur[name.toUpperCase()] = { params: ps.join(";"), value };
    }
    return out.map((e) => {
      const st2 = e.DTSTART && icsDate(e.DTSTART);
      if (!st2) return null;
      const en = e.DTEND && icsDate(e.DTEND);
      const rr = e.RRULE ? Object.fromEntries(e.RRULE.value.split(";").map((x) => x.split("="))) : null;
      let rep = "none";
      if (rr) {
        const f3 = (rr.FREQ || "").toUpperCase(), n2 = +(rr.INTERVAL || 1);
        rep = f3 === "YEARLY" ? "yearly" : f3 === "MONTHLY" ? "monthly" : f3 === "WEEKLY" ? n2 === 2 ? "biweekly" : "weekly" : f3 === "DAILY" ? "daily" : "none";
        if (f3 === "WEEKLY" && n2 > 2) rep = "none";
      }
      let until = "";
      if (rr && rr.UNTIL) {
        const u2 = /^(\d{4})(\d{2})(\d{2})/.exec(rr.UNTIL);
        if (u2) until = `${u2[1]}-${u2[2]}-${u2[3]}`;
      }
      let len = 1;
      if (en && st2.allDay) len = Math.max(1, Math.round((en.date - st2.date) / 864e5));
      else if (en) len = Math.max(1, Math.round((en.date - st2.date) / 864e5) + 1);
      const title = icsVal((e.SUMMARY || {}).value || "Event");
      const loc = e.LOCATION ? icsVal(e.LOCATION.value) : "";
      const desc = e.DESCRIPTION ? icsVal(e.DESCRIPTION.value) : "";
      const bday = /birthday|bday/i.test(title) && rep === "yearly";
      return {
        xuid: e.UID ? e.UID.value : "",
        title: (bday ? title.replace(/'s birthday|’s birthday| birthday/i, "").trim() || title : title) + (st2.time && !bday ? " @" + shortTime(st2.time) : ""),
        kind: bday ? "Birthday" : /school/i.test(title) ? "School" : "Event",
        m: st2.date.getMonth() + 1,
        d: st2.date.getDate(),
        sy: st2.date.getFullYear(),
        y: "",
        rep,
        once: rep === "none",
        until,
        len: Math.min(60, len),
        note: [loc, desc].filter(Boolean).join("\n").slice(0, 400),
        _start: st2.date
      };
    }).filter(Boolean);
  }
  function mergeEvents(list, src) {
    const s2 = S2();
    const cut = addDays(today(), -31);
    let added = 0, updated = 0;
    const keep = list.filter((e) => e.rep !== "none" || e._start >= cut);
    const seen = /* @__PURE__ */ new Set();
    for (const e of keep) {
      const key = e.xuid ? e.xuid + "|" + e.sy + "-" + e.m + "-" + e.d : src + "|" + e.title + "|" + e.sy + e.m + e.d;
      if (seen.has(key)) continue;
      seen.add(key);
      const ex = s2.events.find((x) => x.xkey === key);
      const clean = { ...e };
      delete clean._start;
      delete clean.xuid;
      if (ex) {
        Object.assign(ex, clean, { id: ex.id });
        updated++;
      } else {
        s2.events.push({ ...clean, id: uid(), src, xkey: key });
        added++;
      }
    }
    if (src.startsWith("feed:")) {
      const before = s2.events.length;
      s2.events = s2.events.filter((x) => x.src !== src || seen.has(x.xkey));
      updated += before - s2.events.length;
    }
    return { added, updated };
  }
  function parseVCF(text) {
    const out = [];
    for (const card of unfold(text).split(/BEGIN:VCARD/i).slice(1)) {
      const fn = (/\nFN[^:]*:(.*)/i.exec(card) || [])[1];
      const bd = (/\nBDAY[^:]*:(.*)/i.exec(card) || [])[1];
      if (!fn || !bd) continue;
      const m = /(\d{4}|--)-?(\d{2})-?(\d{2})/.exec(bd.trim());
      if (!m) continue;
      out.push({ title: fn.trim(), kind: "Birthday", rep: "yearly", m: +m[2], d: +m[3], y: m[1] === "--" || m[1] === "1604" ? "" : +m[1], sy: today().getFullYear() });
    }
    return out;
  }
  function csvRows(text) {
    const rows = [];
    let row2 = [], cell = "", q3 = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q3) {
        if (c === '"' && text[i + 1] === '"') {
          cell += '"';
          i++;
        } else if (c === '"') q3 = false;
        else cell += c;
      } else if (c === '"') q3 = true;
      else if (c === "," || c === ";" || c === "	") {
        row2.push(cell);
        cell = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row2.push(cell);
        rows.push(row2);
        row2 = [];
        cell = "";
      } else cell += c;
    }
    if (cell || row2.length) {
      row2.push(cell);
      rows.push(row2);
    }
    return rows.filter((r) => r.some((x) => x.trim()));
  }
  function parseBillsCSV(text) {
    const rows = csvRows(text);
    if (!rows.length) return [];
    const h = rows[0].map((x) => x.toLowerCase().trim());
    const ix = (...ks) => h.findIndex((x) => ks.some((k) => x.includes(k)));
    let iN = ix("name", "bill", "payee", "description", "item"), iA = ix("amount", "amt", "cost", "payment", "price"), iD = ix("due", "day", "date"), iP = ix("company", "provider", "vendor");
    let body = rows.slice(1);
    if (iN < 0 && iA < 0) {
      iN = 0;
      iA = 1;
      iD = 2;
      body = rows;
    }
    return body.map((r) => {
      const name = (r[iN] || "").trim();
      const amt = num(String(r[iA] || "").replace(/[$,\s]/g, ""));
      const dRaw = String(r[iD] ?? "").trim();
      let day2 = parseInt(dRaw, 10);
      const dm = /(\d{1,2})[\/-](\d{1,2})/.exec(dRaw);
      if (dm) day2 = +dm[2];
      const iso = /\d{4}-\d{2}-(\d{2})/.exec(dRaw);
      if (iso) day2 = +iso[1];
      return name ? { name: name.slice(0, 60), amt: amt || "", day: day2 >= 1 && day2 <= 31 ? day2 : "", prov: iP >= 0 ? (r[iP] || "").trim().slice(0, 60) : "" } : null;
    }).filter(Boolean);
  }
  function mergeBills(list) {
    const s2 = S2();
    let added = 0, updated = 0;
    for (const b of list) {
      const ex = s2.bills.find((x) => (x.kind || "bill") === "bill" && x.name.toLowerCase() === b.name.toLowerCase());
      if (ex) {
        if (b.amt !== "") ex.amt = b.amt;
        if (b.day !== "") ex.day = b.day;
        if (b.prov) ex.prov = b.prov;
        updated++;
      } else {
        s2.bills.push({ id: "b_" + uid(), kind: "bill", name: b.name, prov: b.prov, amt: b.amt, day: b.day, cal: true });
        added++;
      }
    }
    return { added, updated };
  }
  var httpsUrl = (u2) => String(u2 || "").trim().replace(/^webcal:\/\//i, "https://");
  async function refreshFeed(f3, quiet) {
    try {
      let text;
      if (NATIVE) {
        const r = await CapacitorHttp.get({ url: httpsUrl(f3.url), headers: { Accept: "text/calendar,*/*" }, responseType: "text" });
        if (r.status < 200 || r.status >= 300) throw new Error("status " + r.status);
        text = String(r.data || "");
      } else {
        const r = await fetch(httpsUrl(f3.url), { headers: { Accept: "text/calendar,*/*" } });
        if (!r.ok) throw new Error("status " + r.status);
        text = await r.text();
      }
      if (!/BEGIN:VCALENDAR/i.test(text)) throw new Error("not a calendar");
      const res = mergeEvents(parseICS(text), "feed:" + f3.id);
      f3.last = (/* @__PURE__ */ new Date()).toISOString();
      f3.err = "";
      commit();
      if (!quiet) toast(`${f3.name}: ${res.added} new, ${res.updated} updated`);
      return res;
    } catch (e) {
      f3.err = "Couldn\u2019t load this calendar link";
      commit();
      if (!quiet) toast(f3.err);
      return null;
    }
  }
  async function refreshAllFeeds() {
    if (!isPlus()) return;
    const p = PX();
    const now = Date.now();
    for (const f3 of p.feeds) if (!f3.last || now - Date.parse(f3.last) > 6 * 36e5) await refreshFeed(f3, true);
    render();
  }
  function importSheet() {
    const p = PX();
    sheet(`<h2>Bring everything in</h2><p class="sub" style="margin:4px 0 12px">Pick what you have. Nothing is changed until you see what was found.</p>
  <div class="addgrid">
    <label class="addopt" tabindex="0"><b>Calendar file</b><span class="sub">.ics from Google, Apple, Outlook or Cozi</span><input type="file" data-pxfile="ics" accept=".ics,text/calendar" hidden></label>
    <button class="addopt" data-act="pxFeedNew"><b>Calendar link ${isPlus() ? "" : '<span class="tag">Plus</span>'}</b><span class="sub">Stays in sync: Cozi, Google, school or team calendars</span></button>
    <label class="addopt" tabindex="0"><b>Bills spreadsheet</b><span class="sub">.csv with name, amount and due day</span><input type="file" data-pxfile="csv" accept=".csv,text/csv,text/plain" hidden></label>
    <label class="addopt" tabindex="0"><b>Birthdays from contacts</b><span class="sub">.vcf contacts file</span><input type="file" data-pxfile="vcf" accept=".vcf,text/vcard,text/x-vcard" hidden></label>
    <button class="addopt" data-act="capOpen"><b>Photos and screenshots ${isPlus() ? "" : '<span class="tag">Plus</span>'}</b><span class="sub">School flyers, receipts, recipes, bank screens</span></button>
    <button class="addopt" data-act="dataSheet2"><b>Household Hub backup</b><span class="sub">Restore a backup file</span></button>
  </div>
  ${p.feeds.length ? `<h3 style="margin-top:16px">Calendar links</h3><div class="list">${p.feeds.map((f3) => `<div class="item"><div class="grow"><b>${esc(f3.name)}</b><p class="sub">${f3.err ? esc(f3.err) : f3.last ? "Updated " + new Date(f3.last).toLocaleString() : "Not loaded yet"}</p></div><button class="btn sm" data-act="pxFeedSync" data-id="${f3.id}">Sync</button><button class="btn sm del" data-act="pxFeedDel" data-id="${f3.id}" aria-label="Remove ${esc(f3.name)}">Remove</button></div>`).join("")}</div>` : ""}
  <details class="pxhelp"><summary>Where do I find my calendar link?</summary>
  <p><b>Google Calendar</b> (on a computer): Settings \u2192 pick the calendar \u2192 copy \u201CSecret address in iCal format\u201D.</p>
  <p><b>Cozi</b>: look in Cozi\u2019s settings for its calendar feed or \u201Csubscribe\u201D option and copy the link.</p>
  <p><b>Apple Calendar</b>: in the Calendar app on a Mac or iCloud.com, share the calendar as a public calendar and copy the link.</p>
  <p><b>Schools and teams</b>: look for \u201CSubscribe\u201D, \u201CiCal\u201D or \u201CAdd to calendar\u201D on their calendar page.</p></details>`, "Import");
  }
  function preview(title, lines, onYes) {
    sheet(
      `<h2>${esc(title)}</h2><div class="list" style="margin-top:10px">${lines.slice(0, 40).map((l) => `<div class="item"><span class="grow">${esc(l)}</span></div>`).join("")}${lines.length > 40 ? `<div class="item sub">\u2026and ${lines.length - 40} more</div>` : ""}</div>`,
      "Import preview",
      false,
      ""
    );
    const foot = document.createElement("div");
    foot.className = "row mfoot";
    foot.innerHTML = '<span class="sp"></span><button class="btn" data-act="mclose">Cancel</button><button class="btn pri" id="pxyes">Add them</button>';
    document.querySelector("#modal .sheet").appendChild(foot);
    document.getElementById("pxyes").onclick = () => {
      onYes();
      close();
      commit();
      render();
    };
  }
  async function onFile(kind, file) {
    const text = await file.text();
    const p = PX();
    if (kind === "ics") {
      const cut = addDays(today(), -31);
      const ev = parseICS(text).filter((e) => e.rep !== "none" || e._start >= cut);
      if (!ev.length) return toast("No current or upcoming events found in that file");
      preview(`Found ${ev.length} event${ev.length === 1 ? "" : "s"}`, ev.map((e) => `${MON[e.m - 1]} ${e.d}${e.rep !== "none" ? " (repeats)" : ""} \u2014 ${e.title}`), () => {
        const r = mergeEvents(ev, "ics");
        p.setup.imported = 1;
        toast(`${r.added} added, ${r.updated} updated`);
      });
    } else if (kind === "vcf") {
      const ev = parseVCF(text);
      if (!ev.length) return toast("No birthdays found in those contacts");
      preview(`Found ${ev.length} birthday${ev.length === 1 ? "" : "s"}`, ev.map((e) => `${MON[e.m - 1]} ${e.d} \u2014 ${e.title}`), () => {
        let n2 = 0;
        for (const e of ev) if (!S2().events.some((x) => x.kind === "Birthday" && x.title.toLowerCase() === e.title.toLowerCase())) {
          S2().events.push({ ...e, id: uid(), src: "vcf" });
          n2++;
        }
        p.setup.imported = 1;
        toast(`${n2} birthday${n2 === 1 ? "" : "s"} added`);
      });
    } else if (kind === "csv") {
      const b = parseBillsCSV(text);
      if (!b.length) return toast("No bills found. The file needs a name and amount column.");
      preview(`Found ${b.length} bill${b.length === 1 ? "" : "s"}`, b.map((x) => `${x.name}${x.amt !== "" ? " \u2014 $" + x.amt : ""}${x.day ? " \xB7 due the " + x.day + "th" : ""}`), () => {
        const r = mergeBills(b);
        p.setup.imported = 1;
        toast(`${r.added} added, ${r.updated} updated`);
      });
    }
  }
  function registerImportActions() {
    act("pxImport", () => importSheet());
    act("pxFeedNew", () => {
      if (!needPlus("Live calendar sync")) return;
      H().openForm({
        title: "Add a calendar link",
        note: "Paste the link that starts with https:// or webcal://. It refreshes every few hours.",
        fields: [{ k: "name", label: "Name", ph: "Kids\u2019 school, Cozi, Soccer", req: 1 }, { k: "url", label: "Calendar link", ph: "https://\u2026", req: 1 }],
        check: (v) => /^(https|webcal):\/\//i.test(v.url) ? "" : "The link should start with https:// or webcal://",
        onSave: (v) => {
          const f3 = { id: uid(), name: v.name, url: v.url };
          PX().feeds.push(f3);
          PX().setup.imported = 1;
          setTimeout(() => refreshFeed(f3).then(() => {
            render();
          }), 50);
        }
      });
    });
    act("pxFeedSync", (id2) => {
      const f3 = PX().feeds.find((x) => x.id === id2);
      if (f3) refreshFeed(f3).then(() => importSheet());
    });
    act("pxFeedDel", (id2) => {
      const p = PX();
      p.feeds = p.feeds.filter((x) => x.id !== id2);
      S2().events = S2().events.filter((e) => e.src !== "feed:" + id2);
      commit();
      importSheet();
    });
    document.addEventListener("change", (e) => {
      const t = e.target;
      if (!t.dataset || !t.dataset.pxfile) return;
      const f3 = t.files && t.files[0];
      if (f3) onFile(t.dataset.pxfile, f3);
      t.value = "";
    });
  }

  // src/plus/onboard.js
  var PICKS = [
    ["home", "Calendar", "Events, birthdays, who\u2019s where", "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"],
    ["save", "Money", "Paydays, bills, subscriptions", "M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5"],
    ["meals", "Meals and groceries", "Plan dinners, shopping list", "M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10"],
    ["proj", "Lists", "To-dos and checklists", "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"],
    ["fit", "Fitness", "Workouts, food, weigh-ins", "M6 8v8M3 10v4M18 8v8M21 10v4M6 12h12"]
  ];
  var SHORT = { home: "Calendar", save: "Money", meals: "Meals", proj: "Lists", fit: "Fitness" };
  var DEFAULT_PICKS = ["home", "proj"];
  var COLORS = ["#0f4c5c", "#d4452a", "#6a4c93", "#2a9d8f", "#e9a03b", "#3a86ff"];
  var st = null;
  var svg = (d, c = "currentColor", s2 = 22, w = 1.8) => `<svg width="${s2}" height="${s2}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  var el = () => {
    let e = document.getElementById("pxob");
    if (!e) {
      e = document.createElement("div");
      e.id = "pxob";
      e.setAttribute("role", "dialog");
      e.setAttribute("aria-modal", "true");
      e.setAttribute("aria-label", "Set up Household Hub");
      document.body.appendChild(e);
    }
    return e;
  };
  function tabsFor(picks2) {
    const order = PICKS.map((p) => p[0]).filter((k) => picks2.has(k));
    return ["today", ...order, "apps", "household"];
  }
  function tabLine(picks2) {
    const t = ["Today", ...PICKS.filter((p) => picks2.has(p[0])).map((p) => SHORT[p[0]])];
    return t.join(" \xB7 ");
  }
  function applyPicks(picks2) {
    const E = H().ecoCfg();
    const bar2 = tabsFor(picks2);
    E.order = [...bar2, ...E.order.filter((k) => !bar2.includes(k))];
    E.hidden = E.order.filter((k) => !bar2.includes(k));
    E.home = "today";
    PX().layout = Math.max(PX().layout || 0, 2);
    PX().setup.picks = [...picks2];
  }
  function progress(n2) {
    return `<div class="obtop">${n2 > 0 ? `<button class="obicon" data-act="obBack" aria-label="Back">${svg("M15 5l-7 7 7 7", "currentColor", 22, 2)}</button>` : '<span class="obicon"></span>'}
    ${n2 > 0 ? `<div class="obbar" role="img" aria-label="Step ${n2} of 3">${[1, 2, 3].map((i) => `<i class="${i <= n2 ? "on" : ""}"></i>`).join("")}</div><span class="obcount">${n2} of 3</span>` : ""}</div>`;
  }
  function paint() {
    const e = el();
    const s2 = st;
    let h = "";
    if (s2.step === 0) {
      h = `<div class="obbody"><div class="obmark">${svg("M3 10.5 12 3l9 7.5M5 9.5V20h14V9.5M10 20v-6h4v6", "var(--teal)", 44)}</div>
      <h1 class="obh1 big">Let\u2019s set up your home.</h1>
      <p class="oblead">Three quick questions, about a minute. Skip any of them.</p></div>
      <div class="obfoot"><button class="obbtn pri" data-act="obNext">Get started</button><button class="obbtn link" data-act="obSkip">Skip setup and look around</button></div>`;
    } else if (s2.step === 1) {
      h = `${progress(1)}<div class="obbody"><h1 class="obh1">What should we call you?</h1>
      <label class="oblabel" for="obname">First name</label><input id="obname" class="obinput" autocomplete="given-name" maxlength="30" value="${esc(s2.name)}">
      <div class="obothers"><p class="obq">Anyone else at home?</p><p class="obhint">Optional. You can add people any time.</p>
      ${s2.others.map((n2, i) => `<label class="oblabel sr" for="obo${i}">Person ${i + 2}</label><input id="obo${i}" class="obinput sm" data-obother="${i}" maxlength="30" placeholder="Name" value="${esc(n2)}">`).join("")}
      ${s2.others.length < 5 ? `<button class="obsmall" data-act="obAddPerson">${svg("M12 5v14M5 12h14", "currentColor", 18, 2)}Add a person</button>` : ""}</div></div>
      <div class="obfoot"><button class="obbtn pri" data-act="obNext">Continue</button></div>`;
    } else if (s2.step === 2) {
      h = `${progress(2)}<div class="obbody"><h1 class="obh1">What do you want help with?</h1><p class="oblead sm">Pick any. They become your tabs.</p>
      <div class="obpicks">${PICKS.map(([k, name, line, ic]) => `<button class="obpick" data-act="obPick" data-id="${k}" aria-pressed="${s2.picks.has(k)}"><span class="obpi">${svg(ic, "var(--teal)")}</span><span class="obpt"><b>${esc(name)}</b><span>${esc(line)}</span></span><span class="obchk" aria-hidden="true"></span></button>`).join("")}</div></div>
      <div class="obfoot"><p class="obtabs">Your tabs: <b>${esc(tabLine(s2.picks))}</b></p><button class="obbtn pri" data-act="obNext">Continue</button></div>`;
    } else {
      const rows = starters().filter((r) => s2.picks.has(r.k));
      h = `${progress(3)}<div class="obbody"><h1 class="obh1">Want a head start?</h1><p class="oblead sm">One quick thing for each. All optional.</p>
      <div class="obstarts">${rows.length ? rows.map((r) => `<div class="obstart"><span class="obst"><small>${esc(SHORT[r.k])}</small><b>${esc(r.title)}</b><span>${esc(r.line)}</span></span>${s2.done.has(r.k) ? `<span class="obdone">${svg("M5 12.5l4.5 4L19 7", "currentColor", 18, 2.4)}Done</span>` : `<button class="obsmall" data-act="obStart" data-id="${r.k}">${esc(r.btn)}</button>`}</div>`).join("") : '<p class="obhint">Nothing picked, so nothing to set up. You\u2019re ready.</p>'}</div></div>
      <div class="obfoot"><p class="obtabs">You can do any of these later.</p><button class="obbtn pri" data-act="obFinish">Finish</button></div>`;
    }
    e.innerHTML = `<div class="obwrap">${h}</div>`;
    e.hidden = false;
    const f3 = s2.step === 1 ? e.querySelector("#obname") : null;
    if (f3) setTimeout(() => {
      try {
        f3.focus({ preventScroll: true });
      } catch (x) {
      }
    }, 30);
  }
  function readNames() {
    const e = el();
    const n2 = e.querySelector("#obname");
    if (n2) st.name = n2.value.trim();
    e.querySelectorAll("[data-obother]").forEach((i) => {
      st.others[+i.dataset.obother] = i.value.trim();
    });
  }
  function saveNames() {
    const p = PX();
    const names = [st.name, ...st.others].map((x) => (x || "").trim()).filter(Boolean);
    if (!names.length) return;
    const old = p.members || [];
    p.members = names.map((name, i) => {
      const m = old.find((x) => x.name === name) || old[i] || {};
      return { id: m.id || uid(), name: name.slice(0, 30), role: "adult", color: m.color || COLORS[i % COLORS.length] };
    });
  }
  function starters() {
    return [
      { k: "save", title: "Add your next payday", line: "Money shows what\u2019s safe to spend until then.", btn: "Add", run: paydayForm },
      { k: "home", title: "Bring in birthdays and events", line: "A calendar file from Google, Apple or Outlook.", btn: "Connect", run: () => H().A.pxImport() },
      { k: "meals", title: "Plan this week\u2019s dinners", line: "Your grocery list fills itself in.", btn: "Start", run: null },
      { k: "proj", title: "Start your list", line: "A few things on your mind right now.", btn: "Add", run: listForm },
      { k: "fit", title: "Set your daily food goals", line: "Calories and protein, carbs, fat.", btn: "Set", run: goalsForm }
    ];
  }
  function nextFriday() {
    const d = today();
    d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7));
    return dstr(d);
  }
  function paydayForm() {
    H().openForm({
      title: "Your next payday",
      note: "Take-home pay. The amount is optional.",
      fields: [
        { k: "anchor", label: "When", type: "date", value: nextFriday(), req: 1 },
        { k: "freq", label: "How often", type: "select", value: "biweekly", options: [["weekly", "Every week"], ["biweekly", "Every 2 weeks"], ["semimonthly", "Twice a month"], ["monthly", "Monthly"]] },
        { k: "amt", label: "Amount (optional)", type: "number" }
      ],
      onSave: (v) => {
        const s2 = S2();
        s2.income = s2.income || [];
        const who = (PX().members[0] || {}).name || "Me";
        s2.income.push({ id: "inc_" + uid(), who, name: "Pay", amt: num(v.amt), freq: v.freq, anchor: v.anchor, cal: true });
        st.done.add("save");
      }
    });
  }
  function listForm() {
    H().openForm({
      title: "Start your list",
      fields: [0, 1, 2].map((i) => ({ k: "i" + i, label: i ? "Another (optional)" : "Something to do", ph: ["Call the plumber", "Return library books", "Renew car registration"][i] })),
      onSave: (v) => {
        const s2 = S2();
        s2.lists = s2.lists || [];
        if (!s2.lists.length) s2.lists.push({ id: "l1", name: "My list", items: [] });
        const L2 = s2.lists[0];
        L2.items = L2.items || [];
        for (const k of ["i0", "i1", "i2"]) if ((v[k] || "").trim()) L2.items.push({ id: uid(), text: v[k].trim().slice(0, 120), done: false });
        st.done.add("proj");
      }
    });
  }
  function goalsForm() {
    const g = S2().goals || {};
    H().openForm({
      title: "Daily food goals",
      note: "Change these any time in Fitness.",
      fields: [{ k: "cal", label: "Calories", type: "number", value: g.cal || 2e3 }, { k: "p", label: "Protein (g)", type: "number", value: g.p || 150, trio: 1 }, { k: "c", label: "Carbs (g)", type: "number", value: g.c || 200 }, { k: "f", label: "Fat (g)", type: "number", value: g.f || 65 }],
      onSave: (v) => {
        S2().goals = { cal: num(v.cal) || 2e3, p: num(v.p) || 150, c: num(v.c) || 200, f: num(v.f) || 65 };
        st.done.add("fit");
      }
    });
  }
  var watch = null;
  function runAside(fn) {
    const e = el();
    e.hidden = true;
    fn();
    clearInterval(watch);
    let seen = false;
    const t0 = Date.now();
    watch = setInterval(() => {
      const open2 = !!H().modal;
      if (open2) seen = true;
      if (seen && !open2) {
        clearInterval(watch);
        commit();
        paint();
      }
      if (!seen && !open2 && Date.now() - t0 > 1500) {
        clearInterval(watch);
        paint();
      }
    }, 200);
  }
  function finish(go) {
    const p = PX();
    p.setup.started = p.setup.started || dstr(today());
    p.setup.done = 1;
    p.setup.hidden = 1;
    applyPicks(st.picks);
    commit();
    el().hidden = true;
    el().innerHTML = "";
    st = null;
    H().A.tab(go || "today");
  }
  function openOnboard() {
    const p = PX();
    const had = (p.setup.picks || []).length ? new Set(p.setup.picks) : new Set(DEFAULT_PICKS);
    st = { step: 0, name: (p.members[0] || {}).name || "", others: (p.members || []).slice(1).map((m) => m.name), picks: had, done: /* @__PURE__ */ new Set() };
    paint();
  }
  function registerOnboard() {
    act("obNext", () => {
      if (st.step === 1) {
        readNames();
        saveNames();
        commit();
      }
      if (st.step === 2) {
        applyPicks(st.picks);
        commit();
      }
      st.step = Math.min(3, st.step + 1);
      paint();
    });
    act("obBack", () => {
      if (st.step === 1) readNames();
      st.step = Math.max(0, st.step - 1);
      paint();
    });
    act("obAddPerson", () => {
      readNames();
      st.others.push("");
      paint();
      const i = el().querySelector(`[data-obother="${st.others.length - 1}"]`);
      if (i) i.focus();
    });
    act("obPick", (k) => {
      st.picks.has(k) ? st.picks.delete(k) : st.picks.add(k);
      paint();
    });
    act("obStart", (k) => {
      const r = starters().find((x) => x.k === k);
      if (!r) return;
      if (!r.run) {
        st.done.add(k);
        finish("meals");
        return;
      }
      runAside(r.run);
    });
    act("obSkip", () => {
      st.picks = /* @__PURE__ */ new Set(["home", "save", "meals", "proj"]);
      finish("today");
    });
    act("obFinish", () => finish("today"));
    document.addEventListener("keydown", (e) => {
      const o = document.getElementById("pxob");
      if (!o || o.hidden || e.key !== "Enter") return;
      if (e.target && e.target.matches && e.target.matches("#pxob input")) {
        e.preventDefault();
        H().A.obNext();
      }
    });
  }

  // src/plus/setup.js
  var AREAS = [["meals", "Meals and groceries"], ["save", "Money and bills"], ["life", "My Life (goals, books, memories)"], ["fit", "Fitness"], ["proj", "Lists and projects"]];
  var COLORS2 = ["#0f4c5c", "#d4452a", "#6a4c93", "#2a9d8f", "#e9a03b", "#3a86ff", "#8d6e63"];
  function steps() {
    const p = PX(), s2 = S2(), shared = (window.__hubIdentity && window.__hubIdentity().mode) === "shared";
    return [
      { k: "family", label: "Tell us who\u2019s using this", done: !!p.profile, act: "pxFamily" },
      { k: "members", label: "Add the people in your home", done: p.members.length > 0, act: "pxSetMembers" },
      { k: "areas", label: "Pick your apps", done: !!p.setup.areas, act: "pxSetApps" },
      { k: "money", label: "Add your paydays", done: (s2.income || []).length > 0 || !!p.setup.skipMoney, act: "pxSetMoney" },
      { k: "bills", label: "Add your bills", done: (s2.bills || []).some((b) => num(b.amt) > 0) || !!p.setup.skipBills, act: "pxSetBills" },
      { k: "import", label: "Bring in your calendar and birthdays", done: !!p.setup.imported || !!p.setup.skipImport, act: "pxSetImport" },
      { k: "style", label: "Pick your handwriting", done: !!p.setup.style, act: "pxSetStyle" },
      { k: "invite", label: "Invite your household", done: shared || !!p.setup.skipInvite, act: "hubShare" },
      { k: "notif", label: "Get a calm morning brief", done: !!p.notif.asked, act: "pxNotifSetup" }
    ];
  }
  function setupCard() {
    const p = PX();
    if (LAUNCH.profile === false || p.setup.hidden || p.setup.done) return "";
    const st2 = steps();
    const done = st2.filter((x) => x.done).length;
    if (done === st2.length) return "";
    const next = st2.find((x) => !x.done);
    return `<section class="card pxcard pxstart" aria-label="Start here"><div class="sh"><h3>Start here</h3><span class="sub">${done} of ${st2.length} done</span></div>
    <div class="bar" aria-hidden="true"><i style="width:${Math.round(done / st2.length * 100)}%"></i></div>
    <div class="row" style="margin-top:8px"><button class="btn pri sm" data-act="${next.act}">${esc(next.label)}</button><button class="btn sm" data-act="pxSetup">See all steps</button><button class="btn link sm" data-act="pxSetupHide">Hide</button></div></section>`;
  }
  function setupSheet() {
    const st2 = steps();
    sheet(`<h2>Start here</h2><p class="sub" style="margin:4px 0 12px">About five minutes. Skip anything \u2014 you can come back from Menu \u2192 Settings.</p>
    <div class="list">${st2.map((x, i) => `<button class="item pxstep" data-act="${x.act}"><span class="chk" aria-pressed="${x.done}" aria-hidden="true"></span><span class="grow">${i + 1}. ${esc(x.label)}</span><span aria-hidden="true">\u203A</span></button>`).join("")}</div>`, "Start here");
  }
  function membersForm() {
    const p = PX();
    const list = p.members.length ? p.members : [{ id: uid(), name: "", role: "adult" }];
    H().openForm({
      title: "Who lives here?",
      note: LAUNCH.kids ? "Names show on the calendar, chores and the handover guide. Kids can be added too." : "Names show on the calendar and the handover guide.",
      fields: [
        ...list.map((m, i) => ({ k: "n" + i, label: i === 0 ? "You" : "Person " + (i + 1), value: m.name, ph: i === 0 ? "Your first name" : "Name" })),
        ...[0, 1, 2].map((j) => ({ k: "x" + j, label: "Add someone", value: "", ph: "Name (optional)" })),
        ...LAUNCH.kids ? [{ k: "kids", label: "Which names are kids? (comma separated)", value: list.filter((m) => m.role === "kid").map((m) => m.name).join(", "), ph: "Jojo, Max" }] : []
      ],
      onSave: (v) => {
        const kids5 = new Set(String(v.kids || "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean));
        const names = [...list.map((m, i) => ({ ...m, name: v["n" + i] })), ...[0, 1, 2].map((j) => ({ id: uid(), name: v["x" + j] }))].filter((m) => m.name);
        p.members = names.map((m, i) => ({ id: m.id || uid(), name: m.name.slice(0, 30), role: kids5.has(m.name.toLowerCase()) ? "kid" : "adult", color: m.color || COLORS2[i % COLORS2.length] }));
        setTimeout(setupSheet, 50);
      }
    });
  }
  function areasForm() {
    const E = H().ecoCfg();
    H().openForm({
      title: "What do you want here?",
      note: "The calendar is always on. You can change this any time in Customize my ecosystem.",
      fields: AREAS.map(([k, l]) => ({ k, label: l, type: "check", value: !E.hidden.includes(k) })),
      onSave: (v) => {
        const E2 = H().ecoCfg();
        for (const [k] of AREAS) {
          const hid = E2.hidden.includes(k);
          if (v[k] && hid) E2.hidden = E2.hidden.filter((x) => x !== k);
          if (!v[k] && !hid) E2.hidden.push(k);
        }
        PX().setup.areas = 1;
        setTimeout(setupSheet, 50);
      }
    });
  }
  function moneyForm() {
    const p = PX();
    const ad = p.members.filter((m) => m.role !== "kid");
    H().openForm({
      title: "Your paydays",
      note: "This powers \u201Csafe to spend\u201D \u2014 what you can spend today without coming up short before the next payday. Use take-home pay.",
      fields: [
        { k: "who", label: "Whose pay?", value: ad[0] ? ad[0].name : "Me", ph: "Me" },
        { k: "name", label: "Employer or source", ph: "Work" },
        { k: "amt", label: "Take-home amount each payday ($)", type: "number", req: 1 },
        { k: "freq", label: "How often", type: "select", value: "biweekly", options: [["weekly", "Every week"], ["biweekly", "Every 2 weeks"], ["semimonthly", "Twice a month"], ["monthly", "Once a month"]] },
        { k: "anchor", label: "A recent or upcoming payday", type: "date", value: dstr(today()), req: 1 },
        { k: "more", label: "Add another paycheck after this", type: "check" }
      ],
      onSave: (v) => {
        const s2 = S2();
        s2.income = s2.income || [];
        s2.income.push({ id: "inc_" + uid(), who: v.who || "Me", name: v.name || "Pay", amt: num(v.amt), freq: v.freq, anchor: v.anchor, cal: true });
        setTimeout(v.more ? moneyForm : setupSheet, 50);
      }
    });
  }
  function billsForm() {
    const s2 = S2();
    const bills = (s2.bills || []).filter((b) => (b.kind || "bill") === "bill").slice(0, 14);
    H().openForm({
      title: "Your bills",
      note: "Amount and the day of the month it\u2019s due. Leave blank anything you don\u2019t have \u2014 you can delete it later in Money.",
      fields: [
        ...bills.flatMap((b) => [{ k: "a_" + b.id, label: b.name + " ($)", type: "number", value: b.amt, trio: 0 }, { k: "d_" + b.id, label: b.name + " due day", type: "number", value: b.day }]),
        { k: "newname", label: "Another bill", ph: "Streaming, gym, daycare\u2026" },
        { k: "newamt", label: "Its amount ($)", type: "number" },
        { k: "newday", label: "Its due day", type: "number" }
      ],
      onSave: (v) => {
        for (const b of bills) {
          const a = v["a_" + b.id], d = v["d_" + b.id];
          if (a !== "") b.amt = num(a);
          if (d !== "") b.day = Math.min(31, Math.max(1, parseInt(d, 10) || 1));
        }
        if (v.newname) s2.bills.push({ id: "b_" + uid(), kind: "bill", name: v.newname.slice(0, 60), prov: "", amt: num(v.newamt) || "", day: Math.min(31, Math.max(1, parseInt(v.newday, 10) || 1)), cal: true });
        PX().setup.skipBills = 1;
        setTimeout(setupSheet, 50);
      }
    });
  }
  function registerSetupActions() {
    act("pxSetup", () => {
      H().closeForm();
      openOnboard();
    });
    act("pxSetupHide", () => {
      PX().setup.hidden = 1;
      commit();
      toast("Find it any time in Menu \u2192 Settings");
    });
    act("pxSetMembers", () => membersForm());
    act("pxSetAreas", () => areasForm());
    act("pxSetApps", () => {
      PX().setup.areas = 1;
      commit();
      close();
      H().A.tab("apps");
    });
    act("pxSetMoney", () => moneyForm());
    act("pxSetBills", () => billsForm());
    act("pxSetImport", () => {
      PX().setup.skipImport = 1;
      commit();
      H().A.pxImport();
    });
    act("pxSetStyle", () => {
      PX().setup.style = 1;
      commit();
      H().styleSheet();
    });
  }
  function maybeStartSetup() {
    const p = PX();
    if (p.setup.started || config_default.DEMO) return;
    p.setup.started = dstr(today());
    commit();
    setTimeout(() => {
      if (!H().modal) openOnboard();
    }, 300);
  }

  // src/plus/handover.js
  var INFO = [
    ["emergency", "Emergency contacts", "Names and numbers to call first"],
    ["doctors", "Doctors, dentist and pharmacy", "Pediatrician, family doctor, dentist, pharmacy and their numbers"],
    ["medical", "Allergies, medications and health notes", "Per person: allergies, daily medicines, conditions"],
    ["school", "School, daycare and activities", "Teachers, pickup times, who is allowed to pick up, coaches"],
    ["routines", "Daily rhythm", "Wake up, meals, naps, screen time, bedtime"],
    ["house", "House notes", "Trash day, thermostat, quirks, where the water shut-off is"],
    ["pets", "Pets", "Food, walks, vet, medicines"],
    ["documents", "Where important things are", "Insurance, will, birth certificates, passports, spare keys (no passwords here)"],
    ["passwords", "Where passwords are kept", "Just the place, e.g. \u201Cour password manager\u201D \u2014 never the passwords themselves"],
    ["wifi", "Wi-Fi", "Network name and guest password"]
  ];
  var SENSITIVE = /* @__PURE__ */ new Set(["documents", "passwords"]);
  var AREAS2 = ["Meals and groceries", "Bills and money", "School and activities", "Doctor and dentist visits", "Birthdays and gifts", "Home upkeep", "Laundry and cleaning", "Kids\u2019 clothes and supplies", "Car and insurance", "Holidays and travel", "Pets", "Caring for our parents"];
  function infoSheet() {
    const p = PX();
    sheet(`<h2>Household info</h2><p class="sub" style="margin:4px 0 12px">The things only one person usually knows. It feeds the handover guide.</p>
    <div class="list">${INFO.map(([k, l, hint]) => `<button class="item" data-act="pxInfoEdit" data-id="${k}"><span class="grow"><b>${esc(l)}</b><span class="sub" style="display:block">${p.info[k] ? esc(String(p.info[k]).split("\n")[0].slice(0, 70)) : esc(hint)}</span></span><span aria-hidden="true">${p.info[k] ? "\u2713" : "+"}</span></button>`).join("")}</div>
    <div class="row" style="margin-top:14px"><button class="btn" data-act="pxOwners">Who handles what</button><button class="btn pri" data-act="pxHandover">Make a handover guide</button></div>`, "Household info");
  }
  function infoEdit(k) {
    const d = INFO.find((x) => x[0] === k);
    const p = PX();
    H().openForm({
      title: d[1],
      note: d[2] + (SENSITIVE.has(k) ? ". Everyone in your household can see this." : ""),
      fields: [{ k: "v", label: d[1], type: "textarea", value: p.info[k] || "", ph: d[2] }],
      onSave: (v) => {
        p.info[k] = v.v.slice(0, 4e3);
        setTimeout(infoSheet, 50);
      }
    });
  }
  function ownersSheet() {
    const p = PX();
    const ms = p.members.filter((m) => m.role !== "kid");
    if (!ms.length) {
      toast("Add the people in your home first");
      return H().A.pxSetMembers();
    }
    const count = Object.fromEntries(ms.map((m) => [m.id, 0]));
    for (const a of AREAS2) if (count[p.owners[a]] != null) count[p.owners[a]]++;
    const total = Object.values(count).reduce((a, b) => a + b, 0) || 1;
    sheet(`<h2>Who handles what</h2><p class="sub" style="margin:4px 0 10px">Not who does the task once \u2014 who keeps it in their head: noticing, planning and following up. Hand an area over by changing its name.</p>
    <div class="pxload">${ms.map((m) => `<div><span>${esc(m.name)}</span><div class="bar"><i style="width:${Math.round(count[m.id] / total * 100)}%;background:${esc(m.color || "#0f4c5c")}"></i></div><span class="num">${count[m.id]}</span></div>`).join("")}</div>
    <div class="list" style="margin-top:12px">${AREAS2.map((a) => `<label class="item"><span class="grow">${esc(a)}</span><select data-pxowner="${esc(a)}" aria-label="Who handles ${esc(a)}">${memberOpts("Nobody yet").filter(([id2]) => !id2 || ms.some((m) => m.id === id2)).map(([id2, n2]) => `<option value="${id2}" ${p.owners[a] === id2 ? "selected" : ""}>${esc(n2)}</option>`).join("")}</select></label>`).join("")}</div>`, "Who handles what");
  }
  function upcoming(days10) {
    const s2 = S2(), out = [];
    for (const e of s2.events || []) {
      const o = H().nextOcc(e);
      if (o && o.days >= 0 && o.days <= days10) out.push({ d: o.start, t: e.title, k: e.kind });
    }
    return out.sort((a, b) => a.d - b.d);
  }
  function billsDue(days10) {
    const s2 = S2(), t = today(), out = [];
    for (const b of s2.bills || []) {
      if ((b.kind || "bill") !== "bill" || !b.day) continue;
      for (const add of [0, 1]) {
        const ym2 = new Date(t.getFullYear(), t.getMonth() + add, 1);
        const dim = new Date(ym2.getFullYear(), ym2.getMonth() + 1, 0).getDate();
        const due = new Date(ym2.getFullYear(), ym2.getMonth(), Math.min(+b.day, dim));
        const k = dstr(due).slice(0, 7);
        let paid2 = false;
        try {
          paid2 = H().billPaid(b, k);
        } catch (e) {
        }
        const diff = Math.round((due - t) / 864e5);
        if (diff >= 0 && diff <= days10 && !paid2) out.push({ d: due, b, amt: (() => {
          try {
            return H().billAmt(b, k);
          } catch (e) {
            return num(b.amt);
          }
        })() });
      }
    }
    return out.sort((a, b) => a.d - b.d);
  }
  function guideHTML(who) {
    const p = PX(), s2 = S2(), sitter = who === "sitter";
    const sec3 = (h, body) => body ? `<section><h2>${esc(h)}</h2>${body}</section>` : "";
    const para = (t) => t ? `<p>${esc(t).replace(/\n/g, "<br>")}</p>` : "";
    const people2 = p.members.length ? `<ul>${p.members.map((m) => `<li><b>${esc(m.name)}</b>${m.role === "kid" ? " (child)" : ""}</li>`).join("")}</ul>` : "";
    const ev = upcoming(14).map((x) => `<li><b>${WD[x.d.getDay()].slice(0, 3)} ${fmtD(x.d)}</b> \u2014 ${esc(x.t)}</li>`).join("");
    const meds = (s2.rem || []).filter((r) => r.on && r.cat === "med").map((r) => `<li>${esc(r.title)} \u2014 ${esc((r.times || []).join(", "))}</li>`).join("");
    const rout = (s2.routines || []).filter((r) => r.on).map((r) => `<li><b>${esc(r.name)}</b> ${esc(r.time || "")}</li>`).join("");
    const bills = billsDue(30).map((x) => `<li><b>${fmtD(x.d)}</b> \u2014 ${esc(x.b.name)} ${x.amt ? money(x.amt) : ""}${x.b.prov ? " \xB7 " + esc(x.b.prov) : ""}</li>`).join("");
    const owners2 = AREAS2.filter((a) => p.owners[a]).map((a) => `<li>${esc(a)}: <b>${esc(memberName(p.owners[a]))}</b></li>`).join("");
    const info = (k) => para(p.info[k]);
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>How our home runs</title>
<style>body{font:16px/1.55 -apple-system,system-ui,sans-serif;color:#10222a;max-width:720px;margin:0 auto;padding:24px}h1{color:#0f4c5c;margin:0}h2{font-size:18px;color:#0f4c5c;border-bottom:2px solid #dcedf1;padding-bottom:4px;margin-top:26px}.sub{color:#566a71}ul{padding-left:20px}li{margin:3px 0}section{break-inside:avoid}@media print{body{padding:0}}</style></head><body>
<h1>How our home runs</h1><p class="sub">${sitter ? "For whoever is helping us out" : "Everything to keep the house running"} \xB7 made ${fmtD(today())}, ${today().getFullYear()} with Household Hub</p>
${sec3("Who lives here", people2)}${sec3("In an emergency", info("emergency"))}${sec3("Doctors and pharmacy", info("doctors"))}${sec3("Allergies, medicines and health", info("medical") + (meds ? `<p><b>Medication reminders</b></p><ul>${meds}</ul>` : ""))}
${sec3("School and activities", info("school"))}${sec3("Daily rhythm", info("routines") + (rout ? `<ul>${rout}</ul>` : ""))}${sec3("Next two weeks", ev ? `<ul>${ev}</ul>` : "")}
${sitter ? "" : sec3("Bills due in the next 30 days", bills ? `<ul>${bills}</ul>` : "")}${sitter ? "" : sec3("Who handles what", owners2 ? `<ul>${owners2}</ul>` : "")}
${sec3("House notes", info("house"))}${sec3("Pets", info("pets"))}${sec3("Wi-Fi", info("wifi"))}
${sitter ? "" : sec3("Where important things are", info("documents") + info("passwords"))}
</body></html>`;
  }
  async function shareGuide(who) {
    const html = guideHTML(who);
    const name = "How our home runs " + dstr(today()) + ".html";
    if (NATIVE) {
      const w = await Filesystem.writeFile({ path: name, directory: Directory.Cache, data: html, encoding: Encoding.UTF8 });
      await Share.share({ title: "How our home runs", files: [w.uri] }).catch(() => {
      });
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
      a.download = name;
      a.click();
    }
  }
  function handoverSheet() {
    if (!needPlus("The handover guide")) return;
    const p = PX();
    const filled = INFO.filter(([k]) => p.info[k]).length;
    sheet(`<h2>Handover guide</h2><p class="sub" style="margin:4px 0 12px">One document with how your home runs \u2014 for a sick day, a work trip, a sitter, or the day you just need someone else to take over. Built from your calendar, bills, routines and household info.</p>
    ${filled < 4 ? `<p class="note">You\u2019ve filled in ${filled} of ${INFO.length} household info sections. The guide is more useful with more. <button class="btn link sm" data-act="pxInfo">Fill in info</button></p>` : ""}
    <div class="addgrid"><button class="addopt" data-act="pxGuide" data-id="partner"><b>For my partner or family</b><span class="sub">Everything, including bills and where documents are</span></button>
    <button class="addopt" data-act="pxGuide" data-id="sitter"><b>For a sitter or helper</b><span class="sub">Kids, routines, contacts and the next two weeks \u2014 no money or documents</span></button>
    <button class="addopt" data-act="pxGuidePreview" data-id="partner"><b>Preview</b><span class="sub">See it before sharing</span></button></div>`, "Handover guide");
  }
  function registerHandoverActions() {
    act("pxInfo", () => infoSheet());
    act("pxInfoEdit", (k) => infoEdit(k));
    act("pxOwners", () => ownersSheet());
    act("pxHandover", () => handoverSheet());
    act("pxGuide", (who) => {
      shareGuide(who);
      PX().setup.guide = 1;
      commit();
    });
    act("pxGuidePreview", (who) => {
      sheet(`<iframe class="pxframe" title="Handover guide preview" srcdoc="${esc(guideHTML(who))}"></iframe>`, "Preview", "Done", `<button class="btn" data-act="pxGuide" data-id="${who}">Share</button>`);
    });
    document.addEventListener("change", (e) => {
      const t = e.target;
      if (!t.dataset || !t.dataset.pxowner) return;
      PX().owners[t.dataset.pxowner] = t.value;
      commit();
      ownersSheet();
    });
  }

  // src/plus/ahead.js
  var YEARLY_PRESETS = [["Car registration", 30, 90], ["Car insurance renewal", 30, 0], ["Home or renters insurance renewal", 30, 0], ["Property tax", 45, 0], ["Passport renewal", 180, 130], ["Driver\u2019s license renewal", 60, 35], ["Annual checkups", 30, 0], ["Dentist cleanings", 21, 0], ["Amazon Prime renewal", 14, 139], ["School registration", 45, 0], ["Summer camp sign-ups", 60, 0], ["Taxes due", 45, 0]];
  var SEASONS = [
    { k: "camp", from: [1, 15], to: [3, 15], t: "Summer camp sign-ups usually open now", why: "Popular camps fill early.", a: "pxAddYearly", id: "Summer camp sign-ups" },
    { k: "tax", from: [1, 20], to: [4, 10], t: "Gather tax documents", why: "W-2s, 1099s, childcare receipts.", a: "pxAddYearly", id: "Taxes due" },
    { k: "bts", from: [7, 1], to: [8, 15], t: "Back-to-school costs are coming", why: "Supplies, clothes, fees \u2014 set a budget now.", a: "tab", id: "save" },
    { k: "hal", from: [9, 20], to: [10, 20], t: "Halloween costumes", why: "Order before the good ones sell out.", a: "calListAdd", id: "" },
    { k: "hol", from: [10, 25], to: [12, 10], t: "Holiday gifts and budget", why: "Make the gift list and set a spending limit.", a: "csub", id: "dates" },
    { k: "flu", from: [9, 1], to: [10, 31], t: "Flu shots for the family", why: "Best before the season starts.", a: "addEvent", id: "" }
  ];
  function inWindow(t, f3, to) {
    const y = t.getFullYear();
    const a = new Date(y, f3[0] - 1, f3[1]), b = new Date(y, to[0] - 1, to[1]);
    return t >= a && t <= b;
  }
  function aheadItems() {
    const p = PX(), s2 = S2(), t = today(), out = [];
    const done = p.aheadDone || {};
    for (const e of s2.events || []) {
      if (!["Birthday", "Anniversary"].includes(e.kind)) continue;
      const o = H().nextOcc(e);
      if (!o || o.days < 0 || o.days > 21) continue;
      const name = e.title.toLowerCase();
      const has = (s2.giftList || []).some((g) => (g.eid === e.id || g.who && g.who.toLowerCase() === name) && !g.got);
      const gotIt = (s2.giftList || []).some((g) => (g.eid === e.id || g.who && g.who.toLowerCase() === name) && g.got);
      if (gotIt) continue;
      out.push({ key: "gift|" + e.id + "|" + dstr(o.start), when: o.start, title: `${e.title}${/birthday|anniversary/i.test(e.title) ? "" : e.kind === "Birthday" ? "\u2019s birthday" : " anniversary"} ${o.days === 0 ? "is today" : "in " + o.days + " day" + (o.days === 1 ? "" : "s")}`, why: has ? "Gift idea saved \u2014 not bought yet." : "No gift idea yet.", act: "addGiftFor", id: e.id, prio: o.days <= 7 ? 1 : 2 });
    }
    for (const x of billsDue(7)) out.push({ key: "bill|" + x.b.id + "|" + dstr(x.d), when: x.d, title: `${x.b.name}${x.amt ? " " + money(x.amt) : ""} due ${dayWord(x.d)}`, why: x.b.prov ? "Paid to " + x.b.prov : "Not marked paid yet.", act: "tab", id: "save", prio: 1 });
    for (const y of p.yearly) {
      let due = new Date(t.getFullYear(), y.m - 1, y.d);
      if (due < t) due = new Date(t.getFullYear() + 1, y.m - 1, y.d);
      const days10 = Math.round((due - t) / 864e5);
      if (days10 > (num(y.lead) || 30)) continue;
      out.push({ key: "yr|" + y.id + "|" + dstr(due), when: due, title: `${y.title} ${dayWord(due)}`, why: (num(y.cost) ? "About " + money(y.cost) + ". " : "") + (y.note || ""), act: "pxYearly", id: "", prio: days10 <= 14 ? 1 : 2 });
    }
    for (const z of SEASONS) if (inWindow(t, z.from, z.to)) out.push({ key: "season|" + z.k + "|" + t.getFullYear(), when: null, title: z.t, why: z.why, act: z.a, id: z.id, prio: 3 });
    try {
      const st2 = H().stsAt(dstr(t));
      if (st2 && st2.short > 0) out.push({ key: "short|" + dstr(t), when: t, title: `You may come up ${money(st2.short)} short before ${fmtD(parseD(st2.lowDs))}`, why: "Based on your bills, paydays and balance.", act: "tab", id: "save", prio: 0 });
    } catch (e) {
    }
    for (const f3 of extra) {
      try {
        out.push(...f3());
      } catch (e) {
      }
    }
    return out.filter((x) => !done[x.key]).sort((a, b) => a.prio - b.prio || (a.when || t) - (b.when || t));
  }
  var extra = [];
  var addAheadSource = (f3) => extra.push(f3);
  function dayWord(d) {
    const n2 = Math.round((d - today()) / 864e5);
    return n2 === 0 ? "today" : n2 === 1 ? "tomorrow" : n2 < 7 ? WD[d.getDay()] : fmtD(d);
  }
  function aheadCard() {
    const items = aheadItems();
    if (!items.length) return "";
    if (!isPlus()) return `<section class="card pxcard"><div class="sh"><h3>Coming up</h3><span class="tag">Plus</span></div><p class="sub">${items.length} thing${items.length === 1 ? "" : "s"} coming up that nobody has planned for yet.</p><button class="btn sm" data-act="pxPlans">See them with Plus</button></section>`;
    return `<section class="card pxcard" aria-label="Coming up"><div class="sh"><h3>Coming up</h3><button class="btn link sm" data-act="pxAhead">See all ${items.length}</button></div>
    <div class="list pxahead">${items.slice(0, 3).map(itemRow).join("")}</div></section>`;
  }
  var itemRow = (x) => `<div class="item"><span class="dot ${x.prio <= 1 ? "s" : ""}" aria-hidden="true"></span><button class="grow pxlink" data-act="${x.act}" data-id="${esc(x.id)}"><b>${esc(x.title)}</b><span class="sub" style="display:block">${esc(x.why)}</span></button><button class="btn sm" data-act="pxAheadDone" data-id="${esc(x.key)}" aria-label="Done or not needed">\u2713</button></div>`;
  function aheadSheet() {
    if (!needPlus("Thinking ahead")) return;
    const items = aheadItems();
    sheet(`<h2>Coming up</h2><p class="sub" style="margin:4px 0 12px">Things that need someone to think ahead. Tap \u2713 when it\u2019s handled or not needed.</p>
    ${items.length ? `<div class="list pxahead">${items.map(itemRow).join("")}</div>` : '<p class="empty">Nothing needs planning right now.</p>'}
    <div class="row" style="margin-top:14px"><button class="btn" data-act="pxYearly">Yearly things to remember</button></div>`, "Coming up");
  }
  function yearlySheet() {
    const p = PX();
    sheet(`<h2>Yearly things</h2><p class="sub" style="margin:4px 0 12px">Renewals and once-a-year jobs. The Hub reminds you before each one.</p>
    ${p.yearly.length ? `<div class="list">${p.yearly.sort((a, b) => a.m - b.m || a.d - b.d).map((y) => `<button class="item" data-act="pxYearlyEdit" data-id="${y.id}"><span class="when">${MON[y.m - 1]} ${y.d}</span><span class="grow">${esc(y.title)}${num(y.cost) ? " \xB7 " + money(y.cost) : ""}</span></button>`).join("")}</div>` : '<p class="empty">Nothing yet. Add some below.</p>'}
    <h3 style="margin-top:14px">Quick add</h3><div class="row pxchips">${YEARLY_PRESETS.filter(([t]) => !p.yearly.some((y) => y.title === t)).map(([t]) => `<button class="btn sm" data-act="pxAddYearly" data-id="${esc(t)}">+ ${esc(t)}</button>`).join("")}</div>`, "Yearly things", "Done", '<button class="btn" data-act="pxYearlyEdit">Add your own</button>');
  }
  function yearlyEdit(id2, preset) {
    const p = PX();
    const y = p.yearly.find((x) => x.id === id2) || (() => {
      const pr = YEARLY_PRESETS.find((x) => x[0] === preset) || [preset || "", 30, 0];
      return { title: pr[0], lead: pr[1], cost: pr[2] || "", m: today().getMonth() + 1, d: 1 };
    })();
    H().openForm({
      title: id2 ? "Edit yearly thing" : "Add a yearly thing",
      fields: [
        { k: "title", label: "What", value: y.title, req: 1 },
        { k: "m", label: "Month", type: "select", value: y.m, options: MON.map((m, i) => [i + 1, m]), trio: 1 },
        { k: "d", label: "Day", type: "number", value: y.d, req: 1 },
        { k: "lead", label: "Remind me days before", type: "number", value: y.lead },
        { k: "cost", label: "Usual cost ($, optional)", type: "number", value: y.cost },
        { k: "note", label: "Notes", value: y.note || "", ph: "Account number, where to pay\u2026" }
      ],
      onSave: (v) => {
        const o = { title: v.title, m: +v.m, d: Math.min(31, Math.max(1, +v.d || 1)), lead: Math.max(1, +v.lead || 30), cost: num(v.cost) || "", note: v.note };
        if (id2) Object.assign(y, o);
        else p.yearly.push({ id: uid(), ...o });
        setTimeout(yearlySheet, 50);
      },
      onDelete: id2 ? () => {
        p.yearly = p.yearly.filter((x) => x.id !== id2);
      } : null
    });
  }
  function nextPaydays(days10) {
    const s2 = S2(), t = today(), out = [];
    for (const src of s2.income || []) for (const add of [0, 1]) {
      const ym2 = dstr(new Date(t.getFullYear(), t.getMonth() + add, 1)).slice(0, 7);
      try {
        for (const d of H().paydays(src, ym2)) {
          const n2 = Math.round((d - t) / 864e5);
          if (n2 >= 0 && n2 <= days10) out.push({ d, who: src.who, amt: num(src.amt) });
        }
      } catch (e) {
      }
    }
    return out.sort((a, b) => a.d - b.d);
  }
  function spentLastWeek() {
    const s2 = S2(), from = dstr(addDays(today(), -7));
    return (s2.expLog || []).filter((x) => x.date >= from && x.date <= dstr(today())).reduce((a, x) => a + num(x.amt), 0);
  }
  function checkinDue() {
    const p = PX();
    const last = p.checkins[p.checkins.length - 1];
    return !last || Math.round((today() - parseD(last.date)) / 864e5) >= 6;
  }
  function checkinCard() {
    if (!checkinDue()) return "";
    return `<section class="card pxcard" aria-label="Money check-in"><div class="sh"><h3>Weekly money check-in</h3>${isPlus() ? "" : '<span class="tag">Plus</span>'}</div><p class="sub">Ten minutes together: what\u2019s coming in, what\u2019s due, and one decision to make. Fewer money fights, no surprises.</p><button class="btn pri sm" data-act="pxCheckin">Start check-in</button></section>`;
  }
  function checkinSheet() {
    if (!needPlus("The weekly money check-in")) return;
    const p = PX();
    let st2 = null;
    try {
      st2 = H().stsAt(dstr(today()));
    } catch (e) {
    }
    const pays = nextPaydays(14), bills = billsDue(14), spent = spentLastWeek();
    const billTot = bills.reduce((a, x) => a + num(x.amt), 0), payTot = pays.reduce((a, x) => a + x.amt, 0);
    const goals = (S2().buckets || []).filter((b) => num(b.goal) > 0).slice(0, 4);
    const last = p.checkins[p.checkins.length - 1];
    sheet(
      `<h2>Money check-in</h2><p class="sub">Week of ${fmtD(today())}</p>
    <div class="figs pxfigs"><div class="fig"><span class="l">Safe to spend today</span><span class="n">${st2 ? money(st2.avail) : "\u2014"}</span></div><div class="fig"><span class="l">Coming in (2 wks)</span><span class="n">${money(payTot)}</span></div><div class="fig"><span class="l">Bills due (2 wks)</span><span class="n">${money(billTot)}</span></div><div class="fig"><span class="l">Spent last 7 days</span><span class="n">${money(spent)}</span></div></div>
    ${bills.length ? `<h3 style="margin-top:14px">Due soon</h3><div class="list">${bills.map((x) => `<div class="item"><span class="when">${fmtD(x.d)}</span><span class="grow">${esc(x.b.name)}</span><span class="num">${x.amt ? money(x.amt) : ""}</span></div>`).join("")}</div>` : ""}
    ${goals.length ? `<h3 style="margin-top:14px">Savings goals</h3>${goals.map((b) => `<div class="pxgoal"><span>${esc(b.name)}</span><span class="num">${money(b.cur)} of ${money(b.goal)}</span><div class="bar"><i style="width:${Math.min(100, Math.round(num(b.cur) / num(b.goal) * 100))}%"></i></div></div>`).join("")}` : ""}
    ${last && last.decision ? `<p class="note">Last time you decided: \u201C${esc(last.decision)}\u201D</p>` : ""}
    <h3 style="margin-top:14px">Talk about</h3><ol class="pxtalk"><li>Anything unexpected last week?</li><li>Anything big coming up?</li><li>Are we on track for our goals?</li><li>One thing to decide together.</li></ol>
    <label class="f"><span>What did you decide?</span><input id="pxdec" placeholder="e.g. No eating out until the 15th" maxlength="160"></label>
    <label class="f"><span>Notes (optional)</span><textarea id="pxnotes" rows="3"></textarea></label>
    ${p.checkins.length ? `<details class="pxhelp"><summary>Past check-ins (${p.checkins.length})</summary>${p.checkins.slice(-12).reverse().map((c) => `<p><b>${fmtD(parseD(c.date))}</b> \xB7 safe to spend ${c.sts != null ? money(c.sts) : "\u2014"}${c.decision ? " \xB7 " + esc(c.decision) : ""}</p>`).join("")}</details>` : ""}`,
      "Money check-in",
      false
    );
    const foot = document.createElement("div");
    foot.className = "row mfoot";
    foot.innerHTML = '<span class="sp"></span><button class="btn" data-act="mclose">Close</button><button class="btn pri" id="pxck">Finish check-in</button>';
    document.querySelector("#modal .sheet").appendChild(foot);
    document.getElementById("pxck").onclick = () => {
      p.checkins.push({ id: uid(), date: dstr(today()), sts: st2 ? st2.avail : null, decision: document.getElementById("pxdec").value.trim(), notes: document.getElementById("pxnotes").value.trim() });
      p.checkins = p.checkins.slice(-60);
      close();
      commit();
      toast("Check-in saved. See you next week.");
    };
  }
  function registerAheadActions() {
    act("pxAhead", () => aheadSheet());
    act("pxAheadDone", (k) => {
      const p = PX();
      p.aheadDone = p.aheadDone || {};
      p.aheadDone[k] = dstr(today());
      const cut = dstr(addDays(today(), -120));
      for (const x in p.aheadDone) if (p.aheadDone[x] < cut) delete p.aheadDone[x];
      commit();
      if (document.querySelector('#modal [aria-label="Coming up"]')) aheadSheet();
    });
    act("pxYearly", () => yearlySheet());
    act("pxYearlyEdit", (id2) => yearlyEdit(id2));
    act("pxAddYearly", (t) => yearlyEdit(null, t));
    act("pxCheckin", () => checkinSheet());
    if (!H().A.addGiftFor) act("addGiftFor", (id2) => H().editGift(null, id2));
  }

  // node_modules/@capacitor/local-notifications/dist/esm/index.js
  init_dist();

  // node_modules/@capacitor/local-notifications/dist/esm/definitions.js
  var Weekday;
  (function(Weekday2) {
    Weekday2[Weekday2["Sunday"] = 1] = "Sunday";
    Weekday2[Weekday2["Monday"] = 2] = "Monday";
    Weekday2[Weekday2["Tuesday"] = 3] = "Tuesday";
    Weekday2[Weekday2["Wednesday"] = 4] = "Wednesday";
    Weekday2[Weekday2["Thursday"] = 5] = "Thursday";
    Weekday2[Weekday2["Friday"] = 6] = "Friday";
    Weekday2[Weekday2["Saturday"] = 7] = "Saturday";
  })(Weekday || (Weekday = {}));

  // node_modules/@capacitor/local-notifications/dist/esm/index.js
  var LocalNotifications = registerPlugin("LocalNotifications", {
    web: () => Promise.resolve().then(() => (init_web7(), web_exports7)).then((m) => new m.LocalNotificationsWeb())
  });

  // src/plus/notify.js
  var DEF = { asked: false, on: false, brief: true, briefAt: "07:00", checkin: true, checkinDay: 0, checkinAt: "19:00", reminders: true };
  var N = { ...DEF };
  var notifPrefs = () => N;
  async function loadNotif() {
    N = { ...DEF, ...await local("notif", {}) };
    PX().notif.asked = PX().notif.asked || N.asked;
  }
  var save = () => setLocal("notif", N);
  function briefText(day2) {
    const ds2 = dstr(day2);
    const ev = upcoming(7).filter((x) => dstr(x.d) === ds2);
    const bills = billsDue(7).filter((x) => dstr(x.d) === ds2);
    const parts = [];
    if (ev.length) parts.push(ev.length === 1 ? ev[0].t : `${ev.length} things: ${ev.slice(0, 2).map((x) => x.t).join(", ")}${ev.length > 2 ? "\u2026" : ""}`);
    if (bills.length) parts.push(bills.map((x) => `${x.b.name}${x.amt ? " " + money(x.amt) : ""} due`).join(", "));
    if (dstr(day2) === dstr(today()) && isPlus()) {
      const a = aheadItems().filter((x) => x.prio <= 1 && !x.key.startsWith("bill|"));
      if (a.length) parts.push(a[0].title);
    }
    return parts.length ? parts.join(" \xB7 ") : "Nothing scheduled. Enjoy the day.";
  }
  async function reschedule() {
    if (!NATIVE || !N.on) return;
    try {
      const pend = await LocalNotifications.getPending();
      if (pend.notifications.length) await LocalNotifications.cancel({ notifications: pend.notifications.map((n2) => ({ id: n2.id })) });
      const list = [];
      let id2 = 1e3;
      const now = /* @__PURE__ */ new Date();
      const at = (d, hm) => {
        const [h, m] = String(hm || "07:00").split(":").map(Number);
        const x = new Date(d);
        x.setHours(h, m || 0, 0, 0);
        return x;
      };
      for (let i = 0; i < 7; i++) {
        const day2 = addDays(today(), i);
        if (N.brief) {
          const when4 = at(day2, N.briefAt);
          if (when4 > now) list.push({ id: id2++, title: `${WD[day2.getDay()]}, ${fmtD(day2)}`, body: briefText(day2), schedule: { at: when4, allowWhileIdle: true }, extra: { go: "home" } });
        }
        if (N.checkin && isPlus() && day2.getDay() === +N.checkinDay) {
          const when4 = at(day2, N.checkinAt);
          if (when4 > now) list.push({ id: id2++, title: "Weekly money check-in", body: "Ten minutes together: what\u2019s coming in, what\u2019s due, one decision.", schedule: { at: when4, allowWhileIdle: true }, extra: { act: "pxCheckin" } });
        }
        if (N.reminders) for (const r of S2().rem || []) {
          if (!r.on || !(r.times || []).length || r.action === "bank") continue;
          let on2 = false;
          try {
            on2 = H().remOn(r, dstr(day2));
          } catch (e) {
          }
          if (!on2) continue;
          for (const t of r.times) {
            const when4 = at(day2, t);
            if (when4 > now && list.length < 60) list.push({ id: id2++, title: r.title || "Reminder", body: r.cat === "med" ? "Time for this medication" : "Reminder from Household Hub", schedule: { at: when4, allowWhileIdle: true }, extra: { act: "remList" } });
          }
        }
      }
      if (list.length) await LocalNotifications.schedule({ notifications: list.slice(0, 60) });
    } catch (e) {
      console.warn("notifications", e);
    }
  }
  async function enable() {
    if (!NATIVE) {
      N.asked = true;
      N.on = true;
      await save();
      PX().notif.asked = 1;
      commit();
      toast("Notifications work in the phone app");
      return true;
    }
    let p = await LocalNotifications.checkPermissions();
    if (p.display !== "granted") p = await LocalNotifications.requestPermissions();
    N.asked = true;
    N.on = p.display === "granted";
    await save();
    PX().notif.asked = 1;
    commit();
    if (N.on) {
      await reschedule();
      toast("You\u2019ll get a calm brief each morning");
    } else toast("Notifications are off. You can turn them on in your phone\u2019s Settings.");
    return N.on;
  }
  function notifSheet() {
    const o = (v, l, cur) => `<option value="${v}" ${String(cur) === String(v) ? "selected" : ""}>${l}</option>`;
    const times = [];
    for (let h = 5; h <= 22; h++) for (const m of [0, 30]) times.push(String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0"));
    const lbl = (t) => {
      let [h, m] = t.split(":").map(Number);
      return (h % 12 || 12) + ":" + String(m).padStart(2, "0") + (h < 12 ? " am" : " pm");
    };
    sheet(`<h2>Notifications</h2><p class="sub" style="margin:4px 0 12px">One calm brief instead of a stream of pings. These settings are for this phone only.</p>
    ${!N.on ? `<button class="btn pri" data-act="pxNotifOn">Turn on notifications</button>` : ""}
    <div class="list" style="margin-top:12px">
    <label class="item"><input type="checkbox" data-pxn="brief" ${N.brief ? "checked" : ""}><span class="grow"><b>Morning brief</b><span class="sub" style="display:block">Today\u2019s plans, bills due and anything coming up</span></span><select data-pxn="briefAt" aria-label="Morning brief time">${times.map((t) => o(t, lbl(t), N.briefAt)).join("")}</select></label>
    <label class="item"><input type="checkbox" data-pxn="checkin" ${N.checkin ? "checked" : ""}><span class="grow"><b>Weekly money check-in</b> ${isPlus() ? "" : '<span class="tag">Plus</span>'}</span><select data-pxn="checkinDay" aria-label="Check-in day">${WD.map((d, i) => o(i, d, N.checkinDay)).join("")}</select><select data-pxn="checkinAt" aria-label="Check-in time">${times.map((t) => o(t, lbl(t), N.checkinAt)).join("")}</select></label>
    <label class="item"><input type="checkbox" data-pxn="reminders" ${N.reminders ? "checked" : ""}><span class="grow"><b>Reminders and medications</b><span class="sub" style="display:block">Alerts for the reminders you set, even when the app is closed</span></span></label></div>`, "Notifications");
  }
  function registerNotifActions() {
    act("pxNotif", () => notifSheet());
    act("pxNotifOn", async () => {
      await enable();
      notifSheet();
    });
    act("pxNotifSetup", async () => {
      sheet(`<h2>A calm morning brief</h2><p class="sub" style="margin-top:6px">One notification each morning with today\u2019s plans, bills due and anything coming up \u2014 instead of a stream of pings. You can change the time or turn it off any time.</p>`, "Morning brief", "Not now", '<button class="btn pri" data-act="pxNotifYes">Turn it on</button>');
      N.asked = true;
      PX().notif.asked = 1;
      await save();
      commit();
    });
    act("pxNotifYes", async () => {
      window.__hub.closeForm();
      await enable();
    });
    document.addEventListener("change", async (e) => {
      const t = e.target;
      if (!t.dataset || !t.dataset.pxn) return;
      const k = t.dataset.pxn;
      N[k] = t.type === "checkbox" ? t.checked : t.value;
      await save();
      reschedule();
    });
    if (NATIVE) LocalNotifications.addListener("localNotificationActionPerformed", (ev) => {
      const x = ev.notification && ev.notification.extra || {};
      setTimeout(() => {
        try {
          if (x.act && window.__hub.A[x.act]) window.__hub.A[x.act]();
          else if (x.go) window.__hub.A.tab(x.go);
        } catch (e) {
        }
      }, 400);
    });
  }

  // src/plus/packs.js
  var FREE_APPS = ["count", "checklists", "helpers"];
  var canUse = (k) => FREE_APPS.includes(k) || offered(k) && (hasPack(k) || trialInfo().active);
  function locked(k) {
    const p = PACKS.find((x) => x.k === k);
    return `<section class="card pxlocked"><h2>${esc(p.name)}</h2><p class="sub" style="margin:6px 0 12px">${esc(p.blurb)}</p><p>Your free trial has ended. Anything you added is safe and comes back when you unlock it.</p>
    <div class="row" style="margin-top:12px"><button class="btn pri" data-act="pxBuy" data-id="${p.id}">Unlock ${esc(p.name)} \xB7 ${esc(p.price)}</button><button class="btn" data-act="pxPlans">See all plans</button></div></section>`;
  }
  var trialNote = (k) => !hasPack(k) && trialInfo().active ? `<p class="note">Included free during your trial (${trialInfo().left} days left). <button class="btn link sm" data-act="pxBuy" data-id="${PACKS.find((x) => x.k === k).id}">Keep it forever</button></p>` : "";
  var PROMPTS = ["What made you smile today?", "What\u2019s one thing you want to remember about this week?", "Who helped you lately, and how?", "What felt heavy today? What would make it lighter?", "What did the kids say or do that you want to keep?", "What are you looking forward to?", "What\u2019s one small win from today?", "Where did your time go today? Is that where you want it?", "What would you tell yourself a year ago?", "What\u2019s something you can let go of this week?", "Describe a favorite moment from today in three sentences.", "What does your family need more of right now?", "What did you do today just for you?", "What are you proud of this month?", "What\u2019s a tradition you want to start?", "What worried you today, and what actually happened?", "Who do you want to reach out to this week?", "What made home feel like home today?", "If today had a title, what would it be?", "What do you want the kids to remember about this season?", "What\u2019s something you learned recently?", "What are three things you\u2019re grateful for right now?", "What drained you today? What filled you up?", "What would make tomorrow 10% easier?", "Write a note to your future self."];
  var MOODS = [["great", "Great"], ["good", "Good"], ["okay", "Okay"], ["low", "Low"], ["rough", "Rough"]];
  var promptFor = (ds2) => {
    const d = parseD(ds2);
    const n2 = Math.floor(d / 864e5);
    return PROMPTS[(n2 % PROMPTS.length + PROMPTS.length) % PROMPTS.length];
  };
  function vJournal() {
    if (!canUse("journal")) return locked("journal");
    const p = PX(), ds2 = dstr(today()), e = p.journal.find((x) => x.date === ds2);
    const past = p.journal.filter((x) => x.date !== ds2).sort((a, b) => b.date.localeCompare(a.date));
    const onThisDay = p.journal.filter((x) => x.date.slice(5) === ds2.slice(5) && x.date < ds2);
    const has = (d) => p.journal.some((x) => x.date === dstr(d));
    const streak = (() => {
      let d = has(today()) ? today() : addDays(today(), -1), n2 = 0;
      while (has(d) && n2 < 3650) {
        n2++;
        d = addDays(d, -1);
      }
      return n2;
    })();
    return `${trialNote("journal")}<section class="sec"><div class="sh"><h2>Today</h2>${streak > 1 ? `<span class="tag">${streak}-day streak</span>` : ""}</div>
    <div class="card"><p class="pxprompt">${esc(e ? e.prompt : promptFor(ds2))}</p>
    ${e ? `<p class="pre" style="margin-top:8px">${esc(e.text)}</p>${e.grat && e.grat.filter(Boolean).length ? `<p class="sub" style="margin-top:8px">Grateful for: ${esc(e.grat.filter(Boolean).join(" \xB7 "))}</p>` : ""}<p class="sub">Mood: ${esc((MOODS.find((m) => m[0] === e.mood) || ["", "\u2014"])[1])}</p><button class="btn sm" data-act="pxJEdit" data-id="${ds2}">Edit</button>` : `<button class="btn pri" data-act="pxJEdit" data-id="${ds2}">Write today\u2019s entry</button>`}</div></section>
    ${onThisDay.length ? `<section class="sec"><h2>On this day</h2>${onThisDay.map((x) => `<div class="card"><p class="sub">${x.date.slice(0, 4)}</p><p class="pre">${esc(x.text.slice(0, 300))}</p></div>`).join("")}</section>` : ""}
    <section class="sec"><div class="sh"><h2>Past entries</h2><span class="sub">${past.length}</span></div>${past.length ? `<div class="list">${past.slice(0, 60).map((x) => `<button class="item" data-act="pxJEdit" data-id="${x.date}"><span class="when">${fmtD(parseD(x.date))}</span><span class="grow">${esc((x.text || "").slice(0, 80))}</span></button>`).join("")}</div>` : '<p class="empty">Your entries will show here.</p>'}</section>`;
  }
  function journalEdit(ds2) {
    const p = PX();
    const e = p.journal.find((x) => x.date === ds2) || { date: ds2, prompt: promptFor(ds2), grat: ["", "", ""], mood: "" };
    H().openForm({
      title: fmtD(parseD(ds2)),
      note: e.prompt,
      fields: [{ k: "text", label: "Your entry", type: "textarea", value: e.text || "" }, { k: "mood", label: "Mood", type: "select", value: e.mood, options: [["", "Choose\u2026"], ...MOODS] }, { k: "g0", label: "Grateful for", value: (e.grat || [])[0] || "" }, { k: "g1", label: "And", value: (e.grat || [])[1] || "" }, { k: "g2", label: "And", value: (e.grat || [])[2] || "" }],
      onSave: (v) => {
        const o = { ...e, text: v.text.slice(0, 8e3), mood: v.mood, grat: [v.g0, v.g1, v.g2] };
        const i = p.journal.findIndex((x) => x.date === ds2);
        if (i >= 0) p.journal[i] = o;
        else p.journal.push({ id: uid(), ...o });
      },
      onDelete: p.journal.some((x) => x.date === ds2) ? () => {
        p.journal = p.journal.filter((x) => x.date !== ds2);
      } : null
    });
  }
  function vCare() {
    if (!canUse("care")) return locked("care");
    const p = PX();
    return `${trialNote("care")}<section class="sec"><div class="sh"><h2>People you care for</h2><button class="btn sm pri" data-act="pxCareEdit">+ Add</button></div>
    ${p.care.length ? p.care.map((c) => `<div class="card"><div class="sh"><h3>${esc(c.name)}${c.rel ? ` <span class="sub">\xB7 ${esc(c.rel)}</span>` : ""}</h3><button class="btn sm" data-act="pxCareEdit" data-id="${c.id}">Edit</button></div>
      ${(c.meds || []).length ? `<p class="sub" style="margin-top:6px"><b>Medications</b></p><ul class="pxul">${c.meds.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}
      ${c.contacts ? `<p class="sub" style="margin-top:6px"><b>Doctors and contacts</b></p><p class="pre">${esc(c.contacts)}</p>` : ""}
      ${c.insurance ? `<p class="sub" style="margin-top:6px"><b>Insurance and benefits</b></p><p class="pre">${esc(c.insurance)}</p>` : ""}
      ${c.notes ? `<p class="sub" style="margin-top:6px"><b>Notes</b></p><p class="pre">${esc(c.notes)}</p>` : ""}
      <div class="row" style="margin-top:10px"><button class="btn sm" data-act="pxCareAppt" data-id="${c.id}">+ Appointment</button><button class="btn sm" data-act="pxCareBill" data-id="${c.id}">+ Bill I pay for them</button><button class="btn sm" data-act="pxCareMed" data-id="${c.id}">+ Med reminder</button></div></div>`).join("") : '<div class="card"><p>Add a parent or loved one you help look after. Keep their medications, doctors, appointments and the bills you cover in one place your siblings can see too.</p></div>'}</section>
    <p class="sub" style="margin-top:12px">Appointments go on your calendar, bills go in Money and medication reminders go in Reminders \u2014 so they show up in your morning brief and handover guide.</p>`;
  }
  function careEdit(id2) {
    const p = PX();
    const c = p.care.find((x) => x.id === id2) || {};
    H().openForm({
      title: id2 ? "Edit " + c.name : "Someone you care for",
      fields: [
        { k: "name", label: "Name", value: c.name, req: 1, ph: "Mom" },
        { k: "rel", label: "Relationship", value: c.rel, ph: "Mother, father-in-law\u2026" },
        { k: "meds", label: "Medications (one per line)", type: "textarea", value: (c.meds || []).join("\n"), ph: "Lisinopril 10mg \u2014 morning" },
        { k: "contacts", label: "Doctors, pharmacy and contacts", type: "textarea", value: c.contacts || "" },
        { k: "insurance", label: "Insurance and benefits", type: "textarea", value: c.insurance || "", ph: "Medicare plan, supplement, where cards are" },
        { k: "notes", label: "Notes", type: "textarea", value: c.notes || "", ph: "Preferences, routines, who visits when" }
      ],
      onSave: (v) => {
        const o = { name: v.name, rel: v.rel, meds: v.meds.split("\n").map((x) => x.trim()).filter(Boolean), contacts: v.contacts, insurance: v.insurance, notes: v.notes };
        if (id2) Object.assign(c, o);
        else p.care.push({ id: uid(), ...o });
      },
      onDelete: id2 ? () => {
        p.care = p.care.filter((x) => x.id !== id2);
      } : null
    });
  }
  function careAppt(id2) {
    const c = PX().care.find((x) => x.id === id2);
    if (!c) return;
    H().openForm({
      title: "Appointment for " + c.name,
      fields: [{ k: "what", label: "What", req: 1, ph: "Cardiology" }, { k: "date", label: "Date", type: "date", req: 1 }, { k: "time", label: "Time", ph: "2:30" }, { k: "who", label: "Who\u2019s taking them", ph: "Name" }, { k: "note", label: "Notes", type: "textarea", ph: "Address, what to bring, questions to ask" }],
      onSave: (v) => {
        const d = parseD(v.date);
        if (!d) return;
        S2().events.push({ id: uid(), title: `${c.name}: ${v.what}${v.time ? " @" + v.time : ""}`, kind: "Appointment", m: d.getMonth() + 1, d: d.getDate(), sy: d.getFullYear(), y: "", rep: "none", once: true, len: 1, note: [v.who ? "Taking them: " + v.who : "", v.note].filter(Boolean).join("\n"), src: "care:" + id2 });
        toast("Added to the calendar");
      }
    });
  }
  function careBill(id2) {
    const c = PX().care.find((x) => x.id === id2);
    if (!c) return;
    H().openForm({
      title: "A bill you pay for " + c.name,
      fields: [{ k: "name", label: "Bill", req: 1, ph: "Pharmacy, phone, home care" }, { k: "amt", label: "Amount ($)", type: "number" }, { k: "day", label: "Due day of the month", type: "number" }],
      onSave: (v) => {
        S2().bills.push({ id: "b_" + uid(), kind: "bill", name: `${c.name} \u2013 ${v.name}`, prov: "", amt: num(v.amt) || "", day: Math.min(31, Math.max(1, parseInt(v.day, 10) || 1)), cal: true, care: id2 });
        toast("Added to Money");
      }
    });
  }
  function careMed(id2) {
    const c = PX().care.find((x) => x.id === id2);
    if (!c) return;
    H().openForm({
      title: "Medication reminder",
      note: "For " + c.name,
      fields: [{ k: "title", label: "Medication", req: 1, value: (c.meds || [])[0] || "" }, { k: "time", label: "Time (24h)", value: "08:00", ph: "08:00" }],
      onSave: (v) => {
        S2().rem = S2().rem || [];
        S2().rem.push({ id: "rem_" + uid(), title: `${c.name}: ${v.title}`, cat: "med", mode: "persistent", every: 15, snooze: 5, times: [/^\d{1,2}:\d{2}$/.test(v.time) ? v.time.padStart(5, "0") : "08:00"], days: [], on: true });
        toast("Reminder added");
      }
    });
  }
  var UPKEEP = [["Change HVAC air filter", 3], ["Test smoke and CO detectors", 6], ["Clean gutters", 6], ["Flush water heater", 12], ["Clean dryer vent", 12], ["Clean fridge coils", 12], ["Service the furnace/AC", 12], ["Oil change", 6], ["Rotate tires", 6], ["Replace wiper blades", 12], ["Deep clean the oven", 6], ["Check fire extinguisher", 12]];
  var nextDue = (t) => {
    const last = parseD(t.last);
    if (!last) return today();
    const d = new Date(last);
    d.setMonth(d.getMonth() + (+t.every || 12));
    return d;
  };
  function vUpkeep() {
    if (!canUse("upkeep")) return locked("upkeep");
    const p = PX();
    const list = p.upkeep.map((t) => ({ t, due: nextDue(t) })).sort((a, b) => a.due - b.due);
    const w = p.warranties = p.warranties || [];
    return `${trialNote("upkeep")}<section class="sec"><div class="sh"><h2>Home upkeep</h2><button class="btn sm pri" data-act="pxUpEdit">+ Add</button></div>
    ${list.length ? `<div class="list">${list.map(({ t, due }) => {
      const n2 = Math.round((due - today()) / 864e5);
      return `<div class="item"><span class="when ${n2 <= 7 ? "due" : ""}">${n2 < 0 ? "Overdue" : n2 === 0 ? "Today" : fmtD(due)}</span><button class="grow pxlink" data-act="pxUpEdit" data-id="${t.id}"><b>${esc(t.title)}</b><span class="sub" style="display:block">Every ${t.every} month${+t.every === 1 ? "" : "s"}${t.last ? " \xB7 last done " + fmtD(parseD(t.last)) : ""}</span></button><button class="btn sm" data-act="pxUpDone" data-id="${t.id}">Done</button></div>`;
    }).join("")}</div>` : ""}
    <h3 style="margin-top:14px">Quick add</h3><div class="row pxchips">${UPKEEP.filter(([n2]) => !p.upkeep.some((t) => t.title === n2)).map(([n2, e]) => `<button class="btn sm" data-act="pxUpQuick" data-id="${esc(n2)}|${e}">+ ${esc(n2)}</button>`).join("")}</div></section>
    <section class="sec"><div class="sh"><h2>Warranties</h2><button class="btn sm" data-act="pxWarEdit">+ Add</button></div>${w.length ? `<div class="list">${w.map((x) => `<button class="item" data-act="pxWarEdit" data-id="${x.id}"><span class="when ${x.until && parseD(x.until) < addDays(today(), 30) ? "due" : ""}">${x.until ? fmtD(parseD(x.until)) + " " + x.until.slice(0, 4) : ""}</span><span class="grow"><b>${esc(x.item)}</b><span class="sub" style="display:block">${esc(x.where || "")}</span></span></button>`).join("")}</div>` : '<p class="empty">Keep track of what\u2019s covered and where the receipt is.</p>'}</section>`;
  }
  function upEdit(id2, preset) {
    const p = PX();
    const t = p.upkeep.find((x) => x.id === id2) || { title: preset ? preset[0] : "", every: preset ? preset[1] : 12, last: "" };
    H().openForm({
      title: id2 ? "Edit task" : "Add upkeep task",
      fields: [{ k: "title", label: "Task", value: t.title, req: 1 }, { k: "every", label: "Every how many months", type: "number", value: t.every, req: 1 }, { k: "last", label: "Last done (optional)", type: "date", value: t.last }, { k: "note", label: "Notes", value: t.note || "", ph: "Filter size 16x25x1, who to call\u2026" }],
      onSave: (v) => {
        const o = { title: v.title, every: Math.max(1, Math.min(60, +v.every || 12)), last: v.last, note: v.note };
        if (id2) Object.assign(t, o);
        else p.upkeep.push({ id: uid(), ...o });
      },
      onDelete: id2 ? () => {
        p.upkeep = p.upkeep.filter((x) => x.id !== id2);
      } : null
    });
  }
  function warEdit(id2) {
    const p = PX();
    p.warranties = p.warranties || [];
    const w = p.warranties.find((x) => x.id === id2) || {};
    H().openForm({
      title: id2 ? "Edit warranty" : "Add a warranty",
      fields: [{ k: "item", label: "Item", value: w.item, req: 1, ph: "Dishwasher" }, { k: "until", label: "Covered until", type: "date", value: w.until }, { k: "where", label: "Where the receipt and paperwork are", value: w.where, ph: "Email from Lowe\u2019s, file drawer" }],
      onSave: (v) => {
        if (id2) Object.assign(w, v);
        else p.warranties.push({ id: uid(), ...v });
      },
      onDelete: id2 ? () => {
        p.warranties = p.warranties.filter((x) => x.id !== id2);
      } : null
    });
  }
  function registerPacks() {
    const H0 = H();
    const def = [{ k: "journal", name: "Journal", icon: "pen", view: vJournal }, { k: "care", name: "Mom & Dad", icon: "heart", view: vCare }, { k: "upkeep", name: "Upkeep", icon: "home", view: vUpkeep }];
    for (const d of def) if (!H0.MODX.some((m) => m.k === d.k)) H0.MODX.push({ ...d, title: d.name, on: false });
    act("pxJEdit", (ds2) => journalEdit(ds2));
    act("pxCareEdit", (id2) => careEdit(id2));
    act("pxCareAppt", (id2) => careAppt(id2));
    act("pxCareBill", (id2) => careBill(id2));
    act("pxCareMed", (id2) => careMed(id2));
    act("pxUpEdit", (id2) => upEdit(id2));
    act("pxUpQuick", (v) => {
      const [n2, e] = v.split("|");
      upEdit(null, [n2, +e]);
    });
    act("pxWarEdit", (id2) => warEdit(id2));
    act("pxUpDone", (id2) => {
      const t = PX().upkeep.find((x) => x.id === id2);
      if (t) {
        t.last = dstr(today());
        commit();
        toast("Nice. Next one " + fmtD(nextDue(t)));
      }
    });
    act("pxPackOpen", (k) => {
      close();
      H().A.tab(k);
    });
    addAheadSource(() => canUse("upkeep") ? PX().upkeep.map((t) => ({ t, due: nextDue(t) })).filter((x) => Math.round((x.due - today()) / 864e5) <= 7).map(({ t, due }) => ({ key: "up|" + t.id + "|" + dstr(due), when: due, title: t.title + (due < today() ? " (overdue)" : " due " + fmtD(due)), why: "Home upkeep", act: "tab", id: "upkeep", prio: 2 })) : []);
    addAheadSource(() => canUse("upkeep") ? (PX().warranties || []).filter((w) => {
      const u2 = parseD(w.until);
      return u2 && u2 >= today() && u2 <= addDays(today(), 30);
    }).map((w) => ({ key: "war|" + w.id, when: parseD(w.until), title: `${w.item} warranty ends ${fmtD(parseD(w.until))}`, why: "Anything to fix before it runs out?", act: "tab", id: "upkeep", prio: 2 })) : []);
  }

  // src/plus/nav.js
  var KEYS = ["tab", "csub", "dsub", "sp", "mtab", "ssub", "lib", "sub", "rv", "cook", "hb", "tcs", "growKid", "teenKid", "trk"];
  var stack = [];
  var snapObj = () => {
    const ui = H().ui, o = {};
    for (const k of KEYS) if (ui[k] != null && ui[k] !== "") o[k] = ui[k];
    return o;
  };
  var snap = () => JSON.stringify(snapObj());
  var NAMES = {
    sp: { exp: "Everyday spending", bills: "Bills", subs: "Subscriptions" },
    mtab: { goals: "Payoff goals", strat: "Reach my goal", what: "What-If Lab", plan: "Annual plan", amort: "Amortization", hist: "Payment history" },
    ssub: { pay: "Paychecks", fore: "Forecast", what: "What if" },
    lib: { meals: "Saved meals", recipes: "Recipes", out: "Eating out" },
    hb: { things: "Things", work: "Work", projects: "Projects", rooms: "Rooms" },
    tcs: { todo: "To-do", parents: "Parents", spend: "Classroom spending" }
  };
  function titleFor(o) {
    const t = o.tab;
    const kids5 = () => PX().members.filter((m) => m.role === "kid");
    try {
      if (t === "home" && o.csub === "dates") return "Birthdays & dates";
      if (t === "spend" && NAMES.sp[o.sp]) return NAMES.sp[o.sp];
      if (t === "mortgage" && NAMES.mtab[o.mtab]) return NAMES.mtab[o.mtab];
      if (t === "savings" && NAMES.ssub[o.ssub]) return NAMES.ssub[o.ssub];
      if (t === "meals" && o.sub === "grocery") return "Groceries";
      if (t === "meals" && o.sub === "recipes") return "Recipe library";
      if (t === "upkeep" && NAMES.hb[o.hb]) return NAMES.hb[o.hb];
      if (t === "teacher" && NAMES.tcs[o.tcs]) return NAMES.tcs[o.tcs];
      if ((t === "grow" || t === "teen") && kids5().length > 1) {
        const k = o[t === "grow" ? "growKid" : "teenKid"];
        if (k) return memberName(k) || null;
      }
      if (t === "track" && o.trk) {
        const x = (PX().trackers || []).find((y) => y.id === o.trk);
        if (x) return x.name;
      }
    } catch (e) {
    }
    return null;
  }
  var currentTitle = () => titleFor(snapObj());
  var nameOf = (o) => titleFor(o) || H().modName(o.tab === "dates" ? "home" : o.tab);
  function backBtn() {
    if (!stack.length) return "";
    const prev = JSON.parse(stack[stack.length - 1]);
    return `<button class="pxback" data-act="pxBack" aria-label="Back to ${esc(nameOf(prev))}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>${esc(nameOf(prev))}</span></button>`;
  }
  function goBack() {
    const m = document.getElementById("modal");
    if (m && !m.hidden && m.innerHTML.trim()) {
      H().closeForm();
      return true;
    }
    if (!stack.length) return false;
    const o = JSON.parse(stack.pop()), ui = H().ui;
    for (const k of KEYS) {
      if (k in o) ui[k] = o[k];
      else delete ui[k];
    }
    if (ui.tab === "meals" && !ui.sub) ui.sub = "plan";
    try {
      history.replaceState(null, "", "#" + ui.tab);
    } catch (e) {
    }
    render();
    try {
      scrollTo(0, 0);
    } catch (e) {
    }
    return true;
  }
  function tiles(rows, grid) {
    return `<div class="${grid ? "pxtiles grid" : "pxtiles"}">${rows.map(([go, t, s2]) => `<button class="pxtile" data-act="pxGo" data-id="${esc(go)}"><span class="grow"><b>${esc(t)}</b>${s2 ? `<span class="sub">${esc(s2)}</span>` : ""}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`).join("")}</div>`;
  }
  function registerNav() {
    window.__pxTiles = (rows, grid) => tiles(rows, grid);
    window.__pxBackBtn = () => backBtn();
    window.__pxTitle = () => currentTitle();
    act("pxBack", () => goBack());
    act("pxGo", (spec) => {
      const ui = H().ui;
      let tab = null;
      for (const part of String(spec).split(";")) {
        const [k, v] = part.split("=");
        if (!k) continue;
        if (k === "tab") {
          tab = v;
          continue;
        }
        if (v === void 0 || v === "") delete ui[k];
        else ui[k] = v;
      }
      if (tab && tab !== ui.tab) H().A.tab(tab);
      else {
        render();
        try {
          scrollTo(0, 0);
        } catch (e) {
        }
      }
    });
    document.addEventListener("click", (e) => {
      const el2 = e.target.closest && e.target.closest("[data-act]");
      if (!el2 || el2.dataset.act === "pxBack") return;
      const pre = snap(), root = !!el2.closest("nav.tabs");
      setTimeout(() => {
        const post = snap();
        if (post === pre) return;
        if (root) stack = [];
        else if (stack.length && stack[stack.length - 1] === post) stack.pop();
        else {
          stack.push(pre);
          if (stack.length > 40) stack.shift();
        }
        render();
      }, 0);
    }, true);
    if (NATIVE) try {
      App.addListener("backButton", () => {
        if (goBack()) return;
        const E = H().ecoCfg();
        if (H().ui.tab !== E.home) {
          stack = [];
          H().A.tab(E.home);
        } else App.minimizeApp().catch(() => {
        });
      });
    } catch (e) {
    }
    let sx = null, sy = 0;
    document.addEventListener("touchstart", (e) => {
      const t = e.touches[0];
      sx = t.clientX < 24 && stack.length ? t.clientX : null;
      sy = t.clientY;
    }, { passive: true });
    document.addEventListener("touchend", (e) => {
      if (sx == null) return;
      const t = e.changedTouches[0];
      if (t.clientX - sx > 80 && Math.abs(t.clientY - sy) < 60) goBack();
      sx = null;
    }, { passive: true });
  }

  // src/plus/housebook.js
  var K = "upkeep";
  var P = () => {
    const p = PX();
    for (const k of ["items", "hwork", "renos", "rooms", "hvals", "upkeep", "vendors"]) p[k] = Array.isArray(p[k]) ? p[k] : [];
    p.home = p.home || {};
    if (Array.isArray(p.warranties) && p.warranties.length) {
      for (const w of p.warranties) if (!p.items.some((i) => i.id === "w_" + w.id)) p.items.push({ id: "w_" + w.id, name: w.item, cat: "Other", warranty: w.until || "", receipt: w.where || "" });
      p.warranties = [];
    }
    return p;
  };
  var sec = () => H().ui.hb || "home";
  var CATS = ["Appliance", "Furniture", "Electronics", "Heating and cooling", "Plumbing", "Outdoor", "Tools", "Other"];
  var PRESETS = [["Refrigerator", "Appliance", 13], ["Dishwasher", "Appliance", 10], ["Washer", "Appliance", 11], ["Dryer", "Appliance", 13], ["Range or oven", "Appliance", 15], ["Microwave", "Appliance", 9], ["Water heater", "Plumbing", 10], ["Furnace", "Heating and cooling", 18], ["Air conditioner", "Heating and cooling", 15], ["Sofa", "Furniture", 0], ["Mattress", "Furniture", 8], ["TV", "Electronics", 0]];
  var LIFE = Object.fromEntries(PRESETS.filter((x) => x[2]).map((x) => [x[0].toLowerCase(), x[2]]));
  var UPKEEP2 = [["Change HVAC air filter", 3], ["Test smoke and CO detectors", 6], ["Clean gutters", 6], ["Flush water heater", 12], ["Clean dryer vent", 12], ["Clean fridge coils", 12], ["Service the furnace/AC", 12], ["Check fire extinguisher", 12], ["Deep clean the oven", 6]];
  var WORK_KINDS = [["repair", "Repair"], ["maint", "Maintenance or service"], ["improve", "Improvement (adds value: new roof, remodel, addition)"], ["inspect", "Inspection"]];
  var days = (d) => Math.round((d - today()) / 864e5);
  var yrs = (s2) => {
    const d = parseD(s2);
    return d ? Math.floor((today() - d) / 315576e5) : null;
  };
  var nextDue2 = (t) => {
    const last = parseD(t.last);
    if (!last) return today();
    const d = new Date(last);
    d.setMonth(d.getMonth() + (+t.every || 12));
    return d;
  };
  var thumbs = (ids) => (ids || []).length ? `<div class="pxthumbs">${ids.slice(0, 6).map((id2) => `<button class="pxthumb" data-act="viewImg" data-id="${esc(id2)}" aria-label="View photo"><img src="${window.BLOBU || ""}${esc(id2)}" alt="" loading="lazy"></button>`).join("")}${ids.length > 6 ? `<span class="sub">+${ids.length - 6}</span>` : ""}</div>` : "";
  var renoSpent = (r) => (r.costs || []).reduce((s2, c) => s2 + num(c.amt), 0);
  var vendorOpts = () => [...new Set([...P().vendors.map((v) => v.name), ...P().hwork.map((w) => w.who), ...P().renos.map((r) => r.contractor)].filter((x) => x && x !== "Us"))];
  var roomOpts = () => [.../* @__PURE__ */ new Set([...P().rooms.map((r) => r.name), "Kitchen", "Living room", "Primary bedroom", "Garage", "Laundry", "Basement", "Outside"])];
  function rememberVendor(name, what) {
    if (!name) return;
    const p = P();
    if (!p.vendors.some((v) => v.name.toLowerCase() === name.toLowerCase())) p.vendors.push({ id: uid(), name, what: what || "" });
  }
  function homeValue() {
    const p = P();
    const v = p.hvals.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
    return v ? { value: num(v.value), date: v.date, kind: v.kind } : p.home.price ? { value: num(p.home.price), date: p.home.bought, kind: "Purchase price" } : null;
  }
  function improvements() {
    const p = P();
    const out = [];
    for (const r of p.renos) {
      const amt = renoSpent(r);
      if (amt) out.push({ date: r.end || r.start || "", what: r.name, amt, kind: "Renovation", who: r.contractor || "" });
    }
    for (const w of p.hwork) if (w.kind === "improve" && num(w.cost)) out.push({ date: w.date, what: w.what, amt: num(w.cost), kind: "Improvement", who: w.who || "" });
    return out.sort((a, b) => a.date.localeCompare(b.date));
  }
  function homeForNetWorth() {
    if (!canUse(K)) return null;
    const p = P();
    if (!p.home.inNW) return null;
    const v = homeValue();
    if (!v) return null;
    return { value: v.value, owe: num(p.home.loanBal) };
  }
  function locked2() {
    const pk = PACKS.find((x) => x.k === K);
    return `<section class="card pxlocked"><h2>${esc(pk.name)}</h2><p class="sub" style="margin:6px 0 12px">${esc(pk.blurb)}</p><p>Your free trial has ended. Everything you added is safe and comes back when you unlock it.</p><div class="row" style="margin-top:12px"><button class="btn pri" data-act="pxBuy" data-id="${pk.id}">Unlock \xB7 ${esc(pk.price)}</button><button class="btn" data-act="pxPlans">All plans</button></div></section>`;
  }
  var trialNote2 = () => !hasPack(K) && trialInfo().active ? `<p class="note">Included free during your trial (${trialInfo().left} days left). <button class="btn link sm" data-act="pxBuy" data-id="${PACKS.find((x) => x.k === K).id}">Keep it forever</button></p>` : "";
  function vHouse() {
    if (!canUse(K)) return locked2();
    const body = { home: vOverview, things: vThings, work: vWork, projects: vProjects, rooms: vRooms }[sec()] || vOverview;
    return `${trialNote2()}${body()}`;
  }
  function vOverview() {
    const p = P(), v = homeValue(), imp = improvements().reduce((s2, x) => s2 + x.amt, 0), bought = num(p.home.price);
    const due = p.upkeep.map((t) => ({ t, d: nextDue2(t) })).filter((x) => days(x.d) <= 14).sort((a, b) => a.d - b.d);
    const war = p.items.filter((i) => {
      const d = parseD(i.warranty);
      return d && days(d) >= 0 && days(d) <= 60;
    });
    const old = p.items.filter((i) => {
      const l = LIFE[(i.name || "").toLowerCase()], y = yrs(i.bought);
      return l && y != null && y >= l - 1;
    });
    return `<section class="sec"><div class="card pxnw"><span class="sub">${v ? esc(v.kind === "Purchase price" ? "What you paid" : "Home value") : "Your home"}</span><span class="pxbig">${v ? money(v.value) : "\u2014"}</span>
      <span class="sub">${v && v.date ? v.kind === "Purchase price" ? "in " + v.date.slice(0, 4) : esc(v.kind) + " \xB7 " + fmtD(parseD(v.date)) + " " + v.date.slice(0, 4) : "Add what you paid and any appraisals"}</span>
      <div class="pxfigs figs" style="margin-top:12px"><div class="fig"><span class="l">Bought for</span><span class="n num">${bought ? money(bought) : "\u2014"}</span></div><div class="fig"><span class="l">Improvements</span><span class="n num">${money(imp)}</span></div>${bought && v && v.kind !== "Purchase price" ? `<div class="fig"><span class="l">Gain so far</span><span class="n num">${money(v.value - bought - imp)}</span></div>` : ""}<div class="fig"><span class="l">Things recorded</span><span class="n">${p.items.length}</span></div></div>
      <div class="row" style="margin-top:12px"><button class="btn sm pri" data-act="pxHbVal">+ Appraisal or value</button><button class="btn sm" data-act="pxHbHome">Home details</button></div>
      ${p.hvals.length ? `<details class="pxhelp"><summary>Value history (${p.hvals.length})</summary>${p.hvals.slice().sort((a, b) => b.date.localeCompare(a.date)).map((x) => `<button class="item pxrowbtn" data-act="pxHbVal" data-id="${x.id}"><span class="grow">${esc(x.kind)}${x.by ? " \xB7 " + esc(x.by) : ""}<span class="sub" style="display:block">${fmtD(parseD(x.date))} ${x.date.slice(0, 4)}</span></span><span class="num">${money(x.value)}</span></button>`).join("")}</details>` : ""}</div></section>
    ${tiles([["hb=things", "Things you bought", p.items.length + " recorded \xB7 warranties and receipts"], ["hb=work", "Repairs and maintenance", p.hwork.length + " records \xB7 " + p.upkeep.length + " on the schedule"], ["hb=projects", "Renovations and projects", p.renos.length ? p.renos.length + " projects" : "Budgets, contractors and finishes"], ["hb=rooms", "Rooms", p.rooms.length ? p.rooms.length + " rooms \xB7 paint and measurements" : "Paint colors, bulbs, filters, sizes"]], true)}
    <section class="sec"><h2>Needs attention</h2>${due.length + war.length + old.length ? `<div class="list">
      ${due.map(({ t, d }) => `<div class="item"><span class="when ${days(d) <= 0 ? "due" : ""}">${days(d) < 0 ? "Overdue" : days(d) === 0 ? "Today" : fmtD(d)}</span><span class="grow">${esc(t.title)}</span><button class="btn sm" data-act="pxUpDone" data-id="${t.id}">Done</button></div>`).join("")}
      ${war.map((i) => `<button class="item" data-act="pxHbItem" data-id="${i.id}"><span class="when due">${fmtD(parseD(i.warranty))}</span><span class="grow">${esc(i.name)} warranty ends<span class="sub" style="display:block">Anything to get fixed for free first?</span></span></button>`).join("")}
      ${old.map((i) => `<button class="item" data-act="pxHbItem" data-id="${i.id}"><span class="when">${yrs(i.bought)} yrs</span><span class="grow">${esc(i.name)} is getting older<span class="sub" style="display:block">Most last about ${LIFE[i.name.toLowerCase()]} years. Worth budgeting for a replacement.</span></span></button>`).join("")}
      </div>` : '<p class="empty">Nothing due. Maintenance, warranties ending and aging appliances show up here.</p>'}</section>
    <section class="sec"><h2>Share and export</h2><div class="addgrid">
      <button class="addopt" data-act="pxHbExport" data-id="buyer"><b>Home history</b><span class="sub">For a buyer, renter or house-sitter: rooms, paint colors, appliances, upkeep and work done. No prices.</span></button>
      <button class="addopt" data-act="pxHbExport" data-id="tax"><b>Improvements for taxes</b><span class="sub">What you paid plus improvements, for your tax preparer when you sell.</span></button>
      <button class="addopt" data-act="pxHbExport" data-id="ins"><b>Insurance list</b><span class="sub">Everything you own with where it came from, cost and serial numbers, for a claim.</span></button></div>
      <p class="sub small" style="margin-top:8px">Exports are a summary of what you entered \u2014 not tax or insurance advice.</p></section>`;
  }
  function vThings() {
    const p = P();
    const by = {};
    for (const i of p.items) (by[i.room || "No room set"] = by[i.room || "No room set"] || []).push(i);
    const total = p.items.reduce((s2, i) => s2 + num(i.price), 0);
    return `<section class="sec"><div class="sh"><h2>Things you bought</h2><button class="btn sm pri" data-act="pxHbItem">+ Thing</button></div>
    ${p.items.length ? `<p class="sub">${p.items.length} things \xB7 ${money(total)} recorded</p>` + Object.keys(by).sort().map((r) => `<h3 class="pxgh">${esc(r)}</h3><div class="list">${by[r].sort((a, b) => (a.name || "").localeCompare(b.name || "")).map((i) => {
      const w = parseD(i.warranty), y = yrs(i.bought);
      return `<button class="item" data-act="pxHbItem" data-id="${i.id}"><span class="grow"><b>${esc(i.name)}</b><span class="sub" style="display:block">${[i.brand, i.store && "from " + i.store, y != null && (y ? y + " yr" + (y > 1 ? "s" : "") + " old" : "new this year")].filter(Boolean).map(esc).join(" \xB7 ")}</span></span>${w ? `<span class="tag ${days(w) < 0 ? "" : days(w) <= 60 ? "due" : "ok"}">${days(w) < 0 ? "warranty over" : "covered to " + fmtD(w) + (w.getFullYear() !== today().getFullYear() ? " " + w.getFullYear() : "")}</span>` : ""}${(i.photos || []).length ? '<span class="sub">\u{1F4F7}</span>' : ""}</button>`;
    }).join("")}</div>`).join("") : '<p class="empty">Appliances, furniture, electronics \u2014 when and where you bought them, the price, model and serial number, warranty and a photo of the receipt.</p>'}
    <h3 class="pxgh">Quick add</h3><div class="row pxchips">${PRESETS.filter(([n2]) => !p.items.some((i) => i.name === n2)).map(([n2]) => `<button class="btn sm" data-act="pxHbItemQuick" data-id="${esc(n2)}">+ ${esc(n2)}</button>`).join("")}</div></section>`;
  }
  function vWork() {
    const p = P();
    const list = p.upkeep.map((t) => ({ t, d: nextDue2(t) })).sort((a, b) => a.d - b.d);
    const hist = p.hwork.slice().sort((a, b) => b.date.localeCompare(a.date));
    const yr = String(today().getFullYear());
    const spent = hist.filter((w) => w.date.slice(0, 4) === yr).reduce((s2, w) => s2 + num(w.cost), 0);
    const ven = vendorOpts().map((n2) => ({ n: n2, jobs: p.hwork.filter((w) => w.who === n2), v: p.vendors.find((x) => x.name === n2) || {} }));
    return `<section class="sec"><div class="sh"><h2>Maintenance schedule</h2><button class="btn sm" data-act="pxUpEdit">+ Task</button></div>
    ${list.length ? `<div class="list">${list.map(({ t, d }) => `<div class="item"><span class="when ${days(d) <= 7 ? "due" : ""}">${days(d) < 0 ? "Overdue" : days(d) === 0 ? "Today" : fmtD(d)}</span><button class="grow pxlink" data-act="pxUpEdit" data-id="${t.id}"><b>${esc(t.title)}</b><span class="sub" style="display:block">Every ${t.every} month${+t.every === 1 ? "" : "s"}${t.last ? " \xB7 last done " + fmtD(parseD(t.last)) : ""}</span></button><button class="btn sm" data-act="pxUpDone" data-id="${t.id}">Done</button></div>`).join("")}</div>` : ""}
    <div class="row pxchips" style="margin-top:8px">${UPKEEP2.filter(([n2]) => !p.upkeep.some((t) => t.title === n2)).map(([n2, e]) => `<button class="btn sm" data-act="pxUpQuick" data-id="${esc(n2)}|${e}">+ ${esc(n2)}</button>`).join("")}</div></section>
    <section class="sec"><div class="sh"><h2>Repairs and work done</h2><button class="btn sm pri" data-act="pxHbWork">+ Record</button></div>
    ${hist.length ? `<p class="sub">${money(spent)} spent in ${yr}</p><div class="list">${hist.map((w) => `<button class="item" data-act="pxHbWork" data-id="${w.id}"><span class="when">${fmtD(parseD(w.date))}<br><span class="sub">${w.date.slice(0, 4)}</span></span><span class="grow"><b>${esc(w.what)}</b><span class="sub" style="display:block">${esc((WORK_KINDS.find((k) => k[0] === w.kind) || ["", ""])[1].split(" (")[0])}${w.who ? " \xB7 " + esc(w.who) : ""}${w.item ? " \xB7 " + esc((p.items.find((i) => i.id === w.item) || {}).name || "") : ""}</span></span>${num(w.cost) ? `<span class="num">${money(w.cost)}</span>` : ""}</button>`).join("")}</div>` : '<p class="empty">Every repair, service call and inspection \u2014 who did it, what it cost, photos, and whether it was an improvement.</p>'}</section>
    ${ven.length ? `<section class="sec"><h2>Your people</h2><div class="list">${ven.map((x) => `<button class="item" data-act="pxHbVendor" data-id="${esc(x.n)}"><span class="grow"><b>${esc(x.n)}</b><span class="sub" style="display:block">${[x.v.what, x.v.phone, x.jobs.length ? x.jobs.length + " job" + (x.jobs.length > 1 ? "s" : "") + " \xB7 " + money(x.jobs.reduce((s2, w) => s2 + num(w.cost), 0)) : ""].filter(Boolean).map(esc).join(" \xB7 ")}</span></span>${x.v.rate ? `<span class="tag">${"\u2605".repeat(+x.v.rate)}</span>` : ""}</button>`).join("")}</div></section>` : ""}`;
  }
  function vProjects() {
    const p = P();
    const list = p.renos.slice().sort((a, b) => (b.start || "").localeCompare(a.start || ""));
    return `<section class="sec"><div class="sh"><h2>Renovations and projects</h2><button class="btn sm pri" data-act="pxHbReno">+ Project</button></div>
    ${list.map((r) => {
      const sp = renoSpent(r), b = num(r.budget);
      return `<div class="card"><div class="sh"><h3>${esc(r.name)}</h3><button class="btn sm" data-act="pxHbReno" data-id="${r.id}">Edit</button></div>
      <p class="sub">${[r.room, r.status === "done" ? "Finished" + (r.end ? " " + fmtD(parseD(r.end)) + " " + r.end.slice(0, 4) : "") : r.status === "plan" ? "Planning" : "In progress", r.contractor].filter(Boolean).map(esc).join(" \xB7 ")}</p>
      ${b ? `<p class="sub">Spent ${money(sp)} of ${money(b)}${sp > b ? ` \xB7 <b style="color:var(--coral)">${money(sp - b)} over</b>` : ""}</p><div class="bar"><i class="${sp > b ? "over" : ""}" style="width:${Math.min(100, sp / b * 100)}%"></i></div>` : sp ? `<p class="sub">Spent ${money(sp)}</p>` : ""}
      ${r.permit ? `<p class="sub">Permit: ${esc(r.permit)}</p>` : ""}${r.finishes ? `<details class="pxhelp"><summary>Finishes, colors and materials</summary><p class="pre">${esc(r.finishes)}</p></details>` : ""}
      ${(r.costs || []).length ? `<details class="pxhelp"><summary>Costs (${r.costs.length})</summary>${r.costs.map((c) => `<p>${c.date ? fmtD(parseD(c.date)) + " \xB7 " : ""}${esc(c.what)} \xB7 ${money(c.amt)}</p>`).join("")}</details>` : ""}
      ${thumbs(r.photos)}<div class="row" style="margin-top:8px"><button class="btn sm" data-act="pxHbCost" data-id="${r.id}">+ Cost</button></div></div>`;
    }).join("") || '<p class="empty">Kitchen remodel, new roof, finished basement: budget against what you spent, contractor, permits, before and after photos and the exact finishes.</p>'}</section>`;
  }
  function vRooms() {
    const p = P();
    return `<section class="sec"><div class="sh"><h2>Rooms</h2><button class="btn sm pri" data-act="pxHbRoom">+ Room</button></div>
    ${p.rooms.map((r) => `<div class="card"><div class="sh"><h3>${esc(r.name)}</h3><button class="btn sm" data-act="pxHbRoom" data-id="${r.id}">Edit</button></div>
      ${[["Paint", r.paint], ["Floors", r.floor], ["Light bulbs", r.bulbs], ["Filters and parts", r.parts], ["Measurements", r.size], ["Notes", r.notes]].filter((x) => x[1]).map(([l, v]) => `<p><b>${l}:</b> <span class="pre">${esc(v)}</span></p>`).join("")}
      ${p.items.filter((i) => i.room === r.name).length ? `<p class="sub">In this room: ${p.items.filter((i) => i.room === r.name).map((i) => esc(i.name)).join(", ")}</p>` : ""}${thumbs(r.photos)}</div>`).join("") || '<p class="empty">Paint colors and finishes, flooring, light bulb types, filter sizes and measurements \u2014 room by room, so touch-ups and shopping are easy.</p>'}</section>`;
  }
  function itemEdit(id2, preset) {
    const p = P();
    const pr = PRESETS.find((x) => x[0] === preset);
    const i = p.items.find((x) => x.id === id2) || { name: pr ? pr[0] : "", cat: pr ? pr[1] : "Appliance", bought: dstr(today()) };
    const used = p.hwork.filter((w) => w.item === id2);
    H().openForm({
      title: id2 ? i.name : "Add something you bought",
      note: used.length ? `Work on this: ${used.map((w) => w.what + " (" + w.date.slice(0, 4) + ")").join(", ")}` : "",
      fields: [
        { k: "name", label: "What", value: i.name, req: 1, ph: "Dishwasher" },
        { k: "cat", label: "Kind", type: "select", value: i.cat || "Other", options: CATS.map((c) => [c, c]) },
        { k: "room", label: "Room", type: "list", value: i.room || "", options: roomOpts() },
        { k: "brand", label: "Brand", value: i.brand },
        { k: "model", label: "Model number", value: i.model },
        { k: "serial", label: "Serial number", value: i.serial },
        { k: "store", label: "Where you bought it", value: i.store, ph: "Lowe\u2019s, Costco, Wayfair" },
        { k: "bought", label: "Date bought", type: "date", value: i.bought },
        { k: "price", label: "Price paid ($)", type: "number", value: i.price },
        { k: "warranty", label: "Warranty covered until", type: "date", value: i.warranty },
        { k: "ext", label: "Extended warranty or protection plan", value: i.ext, ph: "Plan name, phone, policy number" },
        { k: "receipt", label: "Where the receipt and manual are", value: i.receipt, ph: "Email from Lowe\u2019s, kitchen drawer" },
        { k: "photos", label: "Photos (item, receipt, model sticker)", type: "photos", value: i.photos || [] },
        { k: "notes", label: "Notes", type: "textarea", value: i.notes || "" }
      ],
      onSave: (v) => {
        const o = { ...v, price: num(v.price) || "" };
        if (id2) Object.assign(i, o);
        else p.items.push({ id: uid(), ...o });
      },
      onDelete: id2 ? () => {
        p.items = p.items.filter((x) => x.id !== id2);
      } : null
    });
  }
  function workEdit(id2) {
    const p = P();
    const w = p.hwork.find((x) => x.id === id2) || { date: dstr(today()), kind: "repair" };
    H().openForm({
      title: id2 ? w.what : "Record work on the house",
      fields: [
        { k: "what", label: "What was done", value: w.what, req: 1, ph: "Replaced water heater, fixed leak under sink" },
        { k: "kind", label: "Kind of work", type: "select", value: w.kind, options: WORK_KINDS },
        { k: "date", label: "Date", type: "date", value: w.date, req: 1 },
        { k: "who", label: "Who did it", type: "list", value: w.who || "", options: vendorOpts(), ph: "Company or person (or \u201CUs\u201D)" },
        { k: "cost", label: "Cost ($)", type: "number", value: w.cost },
        { k: "item", label: "For which thing (optional)", type: "select", value: w.item || "", options: [["", "None"], ...p.items.map((i) => [i.id, i.name])] },
        { k: "room", label: "Room (optional)", type: "list", value: w.room || "", options: roomOpts() },
        { k: "warranty", label: "Work guaranteed until (optional)", type: "date", value: w.warranty },
        { k: "photos", label: "Photos and invoice", type: "photos", value: w.photos || [] },
        { k: "notes", label: "Notes", type: "textarea", value: w.notes || "" }
      ],
      onSave: (v) => {
        const o = { ...v, cost: num(v.cost) || "" };
        if (id2) Object.assign(w, o);
        else p.hwork.push({ id: uid(), ...o });
        rememberVendor(v.who === "Us" ? "" : v.who);
      },
      onDelete: id2 ? () => {
        p.hwork = p.hwork.filter((x) => x.id !== id2);
      } : null
    });
  }
  function renoEdit(id2) {
    const p = P();
    const r = p.renos.find((x) => x.id === id2) || { status: "plan", start: dstr(today()) };
    H().openForm({
      title: id2 ? r.name : "Add a renovation or project",
      fields: [
        { k: "name", label: "Project", value: r.name, req: 1, ph: "Kitchen remodel" },
        { k: "room", label: "Room or area", type: "list", value: r.room || "", options: roomOpts() },
        { k: "status", label: "Status", type: "select", value: r.status, options: [["plan", "Planning"], ["doing", "In progress"], ["done", "Finished"]] },
        { k: "start", label: "Started", type: "date", value: r.start },
        { k: "end", label: "Finished", type: "date", value: r.end },
        { k: "budget", label: "Budget ($)", type: "number", value: r.budget },
        { k: "contractor", label: "Contractor", type: "list", value: r.contractor || "", options: vendorOpts() },
        { k: "permit", label: "Permit number or notes", value: r.permit },
        { k: "finishes", label: "Finishes, colors and materials", type: "textarea", value: r.finishes || "", ph: "Cabinets: Shaker, Benjamin Moore Hale Navy\nCounters: quartz, Calacatta\nTile: 3x12 white subway" },
        { k: "photos", label: "Before, during and after photos", type: "photos", value: r.photos || [] }
      ],
      onSave: (v) => {
        const o = { ...v, budget: num(v.budget) || "" };
        if (id2) Object.assign(r, o);
        else p.renos.push({ id: uid(), costs: [], ...o });
        rememberVendor(v.contractor, "Contractor");
      },
      onDelete: id2 ? () => {
        p.renos = p.renos.filter((x) => x.id !== id2);
      } : null
    });
  }
  function roomEdit(id2) {
    const p = P();
    const r = p.rooms.find((x) => x.id === id2) || {};
    H().openForm({
      title: id2 ? r.name : "Add a room",
      fields: [
        { k: "name", label: "Room", value: r.name, req: 1, ph: "Kitchen" },
        { k: "paint", label: "Paint colors", type: "textarea", value: r.paint || "", ph: "Walls: Sherwin-Williams Alabaster SW 7008, eggshell\nTrim: Pure White, semi-gloss" },
        { k: "floor", label: "Flooring", value: r.floor, ph: "LVP, Shaw \u201COak Grove\u201D, from Floor & Decor" },
        { k: "bulbs", label: "Light bulbs", value: r.bulbs, ph: "BR30 LED, 2700K" },
        { k: "parts", label: "Filters and parts", value: r.parts, ph: "Fridge filter EDR1RXD1" },
        { k: "size", label: "Measurements", value: r.size, ph: "12\xD714 ft; window 36\xD760 in" },
        { k: "notes", label: "Notes", type: "textarea", value: r.notes || "" },
        { k: "photos", label: "Photos", type: "photos", value: r.photos || [] }
      ],
      onSave: (v) => {
        if (id2) {
          const old = r.name;
          Object.assign(r, v);
          if (old !== v.name) {
            for (const i of p.items) if (i.room === old) i.room = v.name;
          }
        } else p.rooms.push({ id: uid(), ...v });
      },
      onDelete: id2 ? () => {
        p.rooms = p.rooms.filter((x) => x.id !== id2);
      } : null
    });
  }
  function valEdit(id2) {
    const p = P();
    const x = p.hvals.find((v) => v.id === id2) || { date: dstr(today()), kind: "Appraisal" };
    H().openForm({
      title: id2 ? "Edit value" : "Add a home value",
      fields: [
        { k: "kind", label: "Kind", type: "select", value: x.kind, options: ["Appraisal", "Tax assessment", "Agent estimate", "Online estimate", "My estimate"].map((k) => [k, k]) },
        { k: "value", label: "Value ($)", type: "number", value: x.value, req: 1 },
        { k: "date", label: "Date", type: "date", value: x.date, req: 1 },
        { k: "by", label: "By whom (optional)", value: x.by, ph: "Appraiser, county, website" },
        { k: "photos", label: "Report (photo or screenshot)", type: "photos", value: x.photos || [] }
      ],
      onSave: (v) => {
        const o = { ...v, value: num(v.value) };
        if (id2) Object.assign(x, o);
        else p.hvals.push({ id: uid(), ...o });
      },
      onDelete: id2 ? () => {
        p.hvals = p.hvals.filter((v) => v.id !== id2);
      } : null
    });
  }
  function homeEdit() {
    const h = P().home;
    H().openForm({
      title: "Home details",
      note: "Count your home in Net Worth only if you haven\u2019t added it there as an account already.",
      fields: [
        { k: "bought", label: "Date you bought it", type: "date", value: h.bought },
        { k: "price", label: "Price you paid ($)", type: "number", value: h.price },
        { k: "closing", label: "Closing costs you paid ($, optional)", type: "number", value: h.closing },
        { k: "loanBal", label: "Mortgage balance now ($)", type: "number", value: h.loanBal },
        { k: "built", label: "Year built", type: "number", value: h.built },
        { k: "sqft", label: "Square feet", type: "number", value: h.sqft },
        { k: "inNW", label: "Count my home in Net Worth", type: "check", value: !!h.inNW },
        { k: "notes", label: "Notes", type: "textarea", value: h.notes || "", ph: "Where the deed and closing papers are, HOA info, survey" }
      ],
      onSave: (v) => Object.assign(h, { ...v, price: num(v.price) || "", closing: num(v.closing) || "", loanBal: num(v.loanBal) || "" })
    });
  }
  function vendorEdit(name) {
    const p = P();
    let v = p.vendors.find((x) => x.name === name);
    const isNew = !v;
    v = v || { name };
    const jobs = p.hwork.filter((w) => w.who === name);
    H().openForm({
      title: name,
      note: jobs.length ? jobs.map((w) => `${w.date}: ${w.what}${w.cost ? " (" + money(w.cost) + ")" : ""}`).join("\n") : "",
      fields: [{ k: "what", label: "What they do", value: v.what, ph: "Plumber" }, { k: "phone", label: "Phone", value: v.phone }, { k: "rate", label: "Would you hire them again?", type: "select", value: v.rate || "", options: [["", "Not rated"], ["3", "\u2605\u2605\u2605 Yes, great"], ["2", "\u2605\u2605 Okay"], ["1", "\u2605 No"]] }, { k: "notes", label: "Notes", type: "textarea", value: v.notes || "" }],
      onSave: (x) => {
        Object.assign(v, x);
        if (isNew) p.vendors.push({ id: uid(), ...v });
      }
    });
  }
  var q = (s2) => '"' + String(s2 ?? "").replace(/"/g, '""') + '"';
  function taxCSV() {
    const p = P(), h = p.home, imp = improvements();
    const total = imp.reduce((s2, x) => s2 + x.amt, 0);
    const L2 = [
      ["Home purchase and improvements \u2014 summary for your tax preparer. Not tax advice."].map(q).join(","),
      "",
      ["Item", "Date", "Amount"].map(q).join(","),
      ["Purchase price", h.bought || "", num(h.price).toFixed(2)].map(q).join(","),
      ["Closing costs paid", h.bought || "", num(h.closing).toFixed(2)].map(q).join(","),
      ["Improvements total", "", total.toFixed(2)].map(q).join(","),
      ["Purchase + closing + improvements", "", (num(h.price) + num(h.closing) + total).toFixed(2)].map(q).join(","),
      "",
      ["Date", "Type", "What", "Who did it", "Amount"].map(q).join(",")
    ];
    for (const x of imp) L2.push([x.date, x.kind, x.what, x.who, x.amt.toFixed(2)].map(q).join(","));
    L2.push("", q("Repairs and routine maintenance are usually not improvements. Ask your tax preparer what counts."));
    return L2.join("\n") + "\n";
  }
  function insCSV() {
    const p = P();
    const L2 = [["What", "Kind", "Room", "Brand", "Model", "Serial", "Bought from", "Date bought", "Price paid", "Warranty until", "Photos saved", "Receipt is at"].map(q).join(",")];
    for (const i of p.items) L2.push([i.name, i.cat, i.room, i.brand, i.model, i.serial, i.store, i.bought, num(i.price).toFixed(2), i.warranty, (i.photos || []).length, i.receipt].map(q).join(","));
    L2.push(["Total", "", "", "", "", "", "", "", p.items.reduce((s2, i) => s2 + num(i.price), 0).toFixed(2)].map(q).join(","));
    return L2.join("\n") + "\n";
  }
  function buyerHTML() {
    const p = P(), h = p.home;
    const sec3 = (t, b) => b ? `<h2>${t}</h2>${b}` : "";
    const rows = (arr, f3) => arr.length ? `<table>${arr.map(f3).join("")}</table>` : "";
    const body = [
      `<h1>Home history</h1><p class="m">Prepared ${fmtD(today())} ${today().getFullYear()}${h.built ? " \xB7 built " + esc(h.built) : ""}${h.sqft ? " \xB7 " + esc(h.sqft) + " sq ft" : ""}</p>`,
      sec3("Rooms and finishes", p.rooms.map((r) => `<h3>${esc(r.name)}</h3>${[["Paint", r.paint], ["Floors", r.floor], ["Light bulbs", r.bulbs], ["Filters and parts", r.parts], ["Measurements", r.size]].filter((x) => x[1]).map(([l, v]) => `<p><b>${l}:</b> ${esc(v).replace(/\n/g, "<br>")}</p>`).join("")}`).join("")),
      sec3("Appliances and systems", rows(p.items.filter((i) => i.cat !== "Furniture" && i.cat !== "Electronics"), (i) => `<tr><td><b>${esc(i.name)}</b>${i.room ? '<br><span class="m">' + esc(i.room) + "</span>" : ""}</td><td>${[i.brand, i.model && "model " + i.model].filter(Boolean).map(esc).join(" \xB7 ")}</td><td>${i.bought ? "installed " + esc(i.bought.slice(0, 4)) : ""}</td><td>${i.warranty && parseD(i.warranty) >= today() ? "warranty to " + esc(i.warranty) : ""}</td></tr>`)),
      sec3("Renovations", rows(p.renos.filter((r) => r.status === "done"), (r) => `<tr><td><b>${esc(r.name)}</b></td><td>${esc(r.end ? r.end.slice(0, 4) : "")}</td><td>${esc(r.contractor || "")}</td><td>${esc(r.permit ? "permit " + r.permit : "")}</td></tr>`) + p.renos.filter((r) => r.status === "done" && r.finishes).map((r) => `<p><b>${esc(r.name)} finishes:</b> ${esc(r.finishes).replace(/\n/g, "<br>")}</p>`).join("")),
      sec3("Repairs and service", rows(p.hwork.slice().sort((a, b) => b.date.localeCompare(a.date)), (w) => `<tr><td>${esc(w.date)}</td><td><b>${esc(w.what)}</b></td><td>${esc(w.who || "")}</td><td>${w.warranty && parseD(w.warranty) >= today() ? "guaranteed to " + esc(w.warranty) : ""}</td></tr>`)),
      sec3("Regular upkeep", rows(p.upkeep, (t) => `<tr><td><b>${esc(t.title)}</b></td><td>every ${t.every} month${+t.every === 1 ? "" : "s"}</td><td>${t.last ? "last done " + esc(t.last) : ""}</td><td>${esc(t.note || "")}</td></tr>`)),
      sec3("Who we used", rows(p.vendors.filter((v) => +v.rate !== 1), (v) => `<tr><td><b>${esc(v.name)}</b></td><td>${esc(v.what || "")}</td><td>${esc(v.phone || "")}</td><td>${v.rate ? "\u2605".repeat(+v.rate) : ""}</td></tr>`))
    ].join("");
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Home history</title><style>body{font:15px/1.5 -apple-system,system-ui,sans-serif;max-width:760px;margin:24px auto;padding:0 18px;color:#1d2a30}h1{margin:0 0 4px}h2{margin:28px 0 8px;border-bottom:2px solid #0f4c5c;padding-bottom:4px;color:#0f4c5c}h3{margin:16px 0 4px}table{width:100%;border-collapse:collapse}td{padding:6px 8px 6px 0;border-bottom:1px solid #e3e8ea;vertical-align:top}.m{color:#5c6b70}p{margin:4px 0}</style></head><body>${body}<p class="m" style="margin-top:28px">Made with Household Hub.</p></body></html>`;
  }
  async function shareFile(name, data, type) {
    if (NATIVE) {
      const w = await Filesystem.writeFile({ path: name, directory: Directory.Cache, data, encoding: Encoding.UTF8 });
      await Share.share({ title: name, files: [w.uri] }).catch(() => {
      });
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([data], { type }));
      a.download = name;
      a.click();
    }
  }
  function exportSheet(kind) {
    if (kind === "buyer") return sheet(`<h2>Home history</h2><p class="sub" style="margin:4px 0 12px">Rooms and paint colors, appliances and their ages, renovations, repairs, upkeep and the people you used. Prices and personal notes are left out.</p><button class="btn pri" data-act="pxHbShare" data-id="buyer">Share it</button><div class="pxpreview" style="margin-top:14px"><iframe title="Preview" sandbox="" srcdoc="${esc(buyerHTML())}"></iframe></div>`, "Home history");
    const imp = improvements(), p = P();
    if (kind === "tax") return sheet(`<h2>Improvements for taxes</h2><p class="sub" style="margin:4px 0 12px">When you sell, what you paid plus improvements can lower the gain you\u2019re taxed on. Most people lose these receipts. This is a summary of what you entered \u2014 your tax preparer decides what counts.</p>
    <div class="list"><div class="item"><span class="grow">Purchase price</span><span class="num">${money(p.home.price)}</span></div><div class="item"><span class="grow">Closing costs</span><span class="num">${money(p.home.closing)}</span></div>${imp.map((x) => `<div class="item"><span class="grow">${esc(x.what)}<span class="sub" style="display:block">${esc(x.kind)} \xB7 ${esc(x.date)}</span></span><span class="num">${money(x.amt)}</span></div>`).join("")}<div class="item"><b class="grow">Total</b><b class="num">${money(num(p.home.price) + num(p.home.closing) + imp.reduce((s2, x) => s2 + x.amt, 0))}</b></div></div>
    ${p.home.price ? "" : '<p class="note">Add what you paid in Home details.</p>'}<button class="btn pri" style="margin-top:12px" data-act="pxHbShare" data-id="tax">Share as a spreadsheet</button>`, "Improvements for taxes");
    return sheet(`<h2>Insurance list</h2><p class="sub" style="margin:4px 0 12px">${p.items.length} things worth ${money(p.items.reduce((s2, i) => s2 + num(i.price), 0))} recorded, ${p.items.filter((i) => (i.photos || []).length).length} with photos. After a fire, theft or flood, this is the list your insurer asks for. Keep a copy somewhere other than your house.</p>
    <button class="btn pri" data-act="pxHbShare" data-id="ins">Share as a spreadsheet</button>`, "Insurance list");
  }
  function registerHouseBook() {
    const m = H().MODX.find((x) => x.k === K);
    if (m) Object.assign(m, { name: "House Book", title: "House Book", view: vHouse });
    act("pxHbTab", (k) => {
      H().ui.hb = k === "home" ? void 0 : k;
      render();
      scrollTo(0, 0);
    });
    act("pxHbItem", (id2) => itemEdit(id2));
    act("pxHbItemQuick", (n2) => itemEdit(null, n2));
    act("pxHbWork", (id2) => workEdit(id2));
    act("pxHbReno", (id2) => renoEdit(id2));
    act("pxHbRoom", (id2) => roomEdit(id2));
    act("pxHbVal", (id2) => valEdit(id2));
    act("pxHbHome", () => homeEdit());
    act("pxHbVendor", (n2) => vendorEdit(n2));
    act("pxHbExport", (k) => exportSheet(k));
    act("pxHbCost", (id2) => {
      const r = P().renos.find((x) => x.id === id2);
      if (r) H().openForm({ title: "Cost for " + r.name, fields: [{ k: "what", label: "What", req: 1, ph: "Cabinets deposit" }, { k: "amt", label: "Amount ($)", type: "number", req: 1 }, { k: "date", label: "Date", type: "date", value: dstr(today()) }], onSave: (v) => {
        r.costs = r.costs || [];
        r.costs.push({ id: uid(), what: v.what, amt: num(v.amt), date: v.date });
      } });
    });
    act("pxHbShare", (k) => {
      const y = dstr(today());
      if (k === "buyer") shareFile(`Home history ${y}.html`, buyerHTML(), "text/html");
      else if (k === "tax") shareFile(`Home improvements ${y}.csv`, taxCSV(), "text/csv");
      else shareFile(`Home insurance list ${y}.csv`, insCSV(), "text/csv");
    });
    act("pxUpDone", (id2) => {
      const p = P();
      const t = p.upkeep.find((x) => x.id === id2);
      if (!t) return;
      t.last = dstr(today());
      p.hwork.push({ id: uid(), what: t.title, kind: "maint", date: t.last, who: "Us" });
      commit();
      toast("Nice. Next one " + fmtD(nextDue2(t)));
    });
    addAheadSource(() => canUse(K) ? P().items.filter((i) => {
      const d = parseD(i.warranty);
      return d && days(d) >= 0 && days(d) <= 30;
    }).map((i) => ({ key: "hbw|" + i.id + "|" + i.warranty, when: parseD(i.warranty), title: `${i.name} warranty ends ${fmtD(parseD(i.warranty))}`, why: "Anything to get fixed for free first?", act: "tab", id: K, prio: 2 })) : []);
  }

  // src/plus/packs2.js
  var P2 = () => {
    const p = PX();
    p.accts = p.accts || [];
    p.invest = p.invest || [];
    p.props = p.props || [];
    p.rentLog = p.rentLog || {};
    p.rentTx = p.rentTx || [];
    p.nw = p.nw || [];
    p.vendors = p.vendors || [];
    return p;
  };
  var owners = () => [["ours", "Ours (joint)"], ...PX().members.filter((m) => m.role !== "kid").map((m) => [m.id, m.name])];
  var ownerName = (o) => o === "ours" || !o ? "Ours" : memberName(o) || "Ours";
  var stale = (a) => !a.asof || (today() - parseD(a.asof)) / 864e5 > 31;
  var ago = (d) => {
    if (!d) return "never updated";
    const n2 = Math.round((today() - parseD(d)) / 864e5);
    return n2 <= 0 ? "updated today" : n2 === 1 ? "updated yesterday" : `updated ${n2} days ago`;
  };
  var bar = (pct2, cls2 = "") => `<div class="bar"><i class="${cls2}" style="width:${Math.max(0, Math.min(100, pct2))}%"></i></div>`;
  function locked3(k) {
    const p = PACKS.find((x) => x.k === k);
    const buy2 = p.y ? `<button class="btn pri" data-act="pxBuy" data-id="${p.y.id}">${esc(p.y.price)} / year</button><button class="btn" data-act="pxBuy" data-id="${p.m.id}">${esc(p.m.price)} / month</button>` : `<button class="btn pri" data-act="pxBuy" data-id="${p.id}">Unlock \xB7 ${esc(p.price)}</button>`;
    return `<section class="card pxlocked"><h2>${esc(p.name)}</h2><p class="sub" style="margin:6px 0 12px">${esc(p.blurb)}</p><p>Your free trial has ended. Everything you added is safe and comes back when you unlock it.</p><div class="row" style="margin-top:12px">${buy2}<button class="btn" data-act="pxPlans">All plans</button></div></section>`;
  }
  var trialNote3 = (k) => !hasPack(k) && trialInfo().active ? `<p class="note">Included free during your trial (${trialInfo().left} days left). <button class="btn link sm" data-act="pxPacks">Keep it</button></p>` : "";
  var ACCT_TYPES = [["checking", "Checking"], ["savings", "Savings"], ["cash", "Cash"], ["credit", "Credit card"], ["loan", "Loan"], ["car", "Car loan"], ["student", "Student loan"], ["mortgage", "Mortgage"], ["asset", "Home, car or other thing of value"], ["other", "Other"]];
  var isDebt = (t) => ["credit", "loan", "car", "student", "mortgage"].includes(t);
  function moneyTabAccounts() {
    return (S2().accounts || []).filter((a) => a.bal != null && a.bal !== "").map((a) => ({ name: a.name, type: a.type, bal: num(a.bal), asof: a.asof }));
  }
  function netWorth() {
    const p = P2();
    let assets = 0, debts = 0;
    const addA = (t, v) => {
      if (isDebt(t)) debts += Math.abs(v);
      else assets += v;
    };
    for (const a of moneyTabAccounts()) addA(a.type, a.bal);
    if (canUse("accounts")) for (const a of p.accts) addA(a.type, num(a.bal));
    if (canUse("invest")) for (const a of p.invest) assets += num(a.bal);
    const hb = homeForNetWorth();
    if (hb) {
      assets += hb.value;
      debts += hb.owe;
    }
    if (canUse("rentals")) for (const r of p.props) {
      assets += num(r.value);
      debts += num(r.loanBal);
    }
    return { assets, debts, net: assets - debts };
  }
  function snapshot() {
    const p = P2(), n2 = netWorth(), d = dstr(today());
    const last = p.nw[p.nw.length - 1];
    if (last && last.d === d) Object.assign(last, n2);
    else p.nw.push({ d, ...n2 });
    p.nw = p.nw.slice(-400);
  }
  function trend() {
    const p = P2();
    if (p.nw.length < 2) return "";
    const pts = p.nw.slice(-12), vals = pts.map((x) => x.net), hi = Math.max(...vals), lo = Math.min(...vals), allPos = lo > 0, base = allPos ? Math.max(0, lo - (hi - lo || hi) * 0.5) : 0, max = Math.max(...vals.map((v) => Math.abs(v - base)), 1);
    return `<div class="pxtrend" aria-label="Net worth over time">${pts.map((x) => `<div title="${fmtD(parseD(x.d))}: ${money(x.net)}"><i style="height:${Math.max(4, Math.abs(x.net - base) / max * 100)}%" class="${x.net < 0 ? "neg" : ""}"></i><span>${MON[parseD(x.d).getMonth()]}</span></div>`).join("")}</div>`;
  }
  function vAccounts() {
    if (!canUse("accounts")) return locked3("accounts");
    const p = P2(), n2 = netWorth(), last = p.nw.length > 1 ? p.nw[p.nw.length - 2] : null;
    const groups = {};
    for (const a of p.accts) (groups[a.owner || "ours"] = groups[a.owner || "ours"] || []).push(a);
    const mt = moneyTabAccounts();
    return `${trialNote3("accounts")}<section class="sec"><div class="card pxnw"><span class="sub">Net worth</span><span class="pxbig">${money(n2.net)}</span>
    ${last ? `<span class="sub">${n2.net >= last.net ? "\u25B2" : "\u25BC"} ${money(Math.abs(n2.net - last.net))} since ${fmtD(parseD(last.d))}</span>` : '<span class="sub">Tap \u201CSave today\u2019s total\u201D to start your history</span>'}
    <div class="pxab"><div><span class="sub">What you own</span><b class="num">${money(n2.assets)}</b></div><div><span class="sub">What you owe</span><b class="num">${money(n2.debts)}</b></div></div>${trend()}
    <div class="row" style="margin-top:10px"><button class="btn sm pri" data-act="pxAcctEdit">+ Account</button><button class="btn sm" data-act="pxNwSave">Save today\u2019s total</button></div></div></section>
    ${Object.keys(groups).map((o) => `<section class="sec"><div class="sh"><h2>${esc(ownerName(o))}</h2><span class="sub num">${money(groups[o].reduce((s2, a) => s2 + (isDebt(a.type) ? -Math.abs(num(a.bal)) : num(a.bal)), 0))}</span></div><div class="list">${groups[o].map((a) => `<button class="item" data-act="pxAcctEdit" data-id="${a.id}"><span class="grow"><b>${esc(a.name)}</b><span class="sub" style="display:block">${esc((ACCT_TYPES.find((t) => t[0] === a.type) || ["", "Account"])[1])} \xB7 ${ago(a.asof)}${stale(a) ? ' \xB7 <span class="tag due">update</span>' : ""}</span></span><span class="num">${isDebt(a.type) ? "\u2212" : ""}${money(Math.abs(num(a.bal)))}</span></button>`).join("")}</div></section>`).join("")}
    ${mt.length ? `<section class="sec"><div class="sh"><h2>From your Money tab</h2><button class="btn link sm" data-act="tab" data-id="save">Open Money</button></div><div class="list">${mt.map((a) => `<div class="item"><span class="grow">${esc(a.name)}<span class="sub" style="display:block">${ago(a.asof)}</span></span><span class="num">${isDebt(a.type) ? "\u2212" : ""}${money(Math.abs(a.bal))}</span></div>`).join("")}</div></section>` : ""}
    ${!p.accts.length ? '<div class="card" style="margin-top:14px"><p>Add every account your household has \u2014 yours, your partner\u2019s and joint \u2014 including cards, loans and things you own like a car. Update balances once a month and watch your net worth grow.</p></div>' : ""}
    <p class="sub small" style="margin-top:12px">Balances are entered by you. ${canUse("invest") ? "Investments and " : ""}${canUse("rentals") ? "rental property equity " : ""}${canUse("invest") || canUse("rentals") ? "are included in net worth." : ""}</p>`;
  }
  function acctEdit(id2) {
    const p = P2();
    const a = p.accts.find((x) => x.id === id2) || { type: "checking", owner: "ours" };
    H().openForm({
      title: id2 ? a.name : "Add an account",
      fields: [
        { k: "name", label: "Name", value: a.name, req: 1, ph: "Chase checking, Amex, Car loan" },
        { k: "type", label: "Type", type: "select", value: a.type, options: ACCT_TYPES },
        { k: "owner", label: "Whose", type: "select", value: a.owner || "ours", options: owners() },
        { k: "bal", label: "Balance today ($)", type: "number", value: a.bal, req: 1 },
        { k: "apr", label: "Interest rate % (cards and loans, optional)", type: "number", value: a.apr },
        { k: "note", label: "Notes", value: a.note || "", ph: "Last 4 digits are fine; never passwords" }
      ],
      onSave: (v) => {
        const o = { name: v.name, type: v.type, owner: v.owner, bal: num(v.bal), apr: v.apr === "" ? "" : num(v.apr), note: v.note, asof: dstr(today()) };
        if (id2) Object.assign(a, o);
        else p.accts.push({ id: uid(), ...o });
        snapshot();
      },
      onDelete: id2 ? () => {
        p.accts = p.accts.filter((x) => x.id !== id2);
        snapshot();
      } : null
    });
  }
  var INV_TYPES = [["401k", "401(k) / 403(b)"], ["ira", "IRA"], ["roth", "Roth IRA"], ["brokerage", "Brokerage"], ["hsa", "HSA"], ["529", "529 college savings"], ["pension", "Pension"], ["crypto", "Crypto"], ["other", "Other"]];
  function vInvest() {
    if (!canUse("invest")) return locked3("invest");
    const p = P2();
    const tot = p.invest.reduce((s2, a) => s2 + num(a.bal), 0), monthly = p.invest.reduce((s2, a) => s2 + num(a.contrib), 0);
    const byType = {};
    for (const a of p.invest) byType[a.type] = (byType[a.type] || 0) + num(a.bal);
    const anyStale = p.invest.some(stale);
    return `${trialNote3("invest")}<section class="sec"><div class="card pxnw"><span class="sub">Invested</span><span class="pxbig">${money(tot)}</span><span class="sub">${monthly ? money(monthly) + " going in each month" : "Add monthly contributions to see what\u2019s going in"}</span>
    ${tot ? `<div class="pxalloc">${Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([t, v]) => `<div><span>${esc((INV_TYPES.find((x) => x[0] === t) || ["", t])[1])}</span>${bar(v / tot * 100)}<span class="num">${Math.round(v / tot * 100)}%</span></div>`).join("")}</div>` : ""}
    <div class="row" style="margin-top:10px"><button class="btn sm pri" data-act="pxInvEdit">+ Account</button>${anyStale ? '<button class="btn sm" data-act="pxInvUpdate">Update balances</button>' : ""}</div></div></section>
    <section class="sec"><div class="list">${p.invest.map((a) => {
      const g = num(a.goal);
      return `<button class="item" data-act="pxInvEdit" data-id="${a.id}"><span class="grow"><b>${esc(a.name)}</b><span class="sub" style="display:block">${esc((INV_TYPES.find((t) => t[0] === a.type) || ["", ""])[1])} \xB7 ${esc(a.for ? "for " + a.for : ownerName(a.owner))} \xB7 ${ago(a.asof)}</span>${g ? `${bar(num(a.bal) / g * 100)}<span class="sub">${Math.round(num(a.bal) / g * 100)}% of ${money(g)}${a.by ? " by " + a.by : ""}</span>` : ""}</span><span class="num">${money(a.bal)}</span></button>`;
    }).join("") || '<div class="item sub">Add retirement, brokerage, HSA and college accounts. Update balances once a month from your statements.</div>'}</div></section>
    <p class="sub small" style="margin-top:12px">For tracking only. Household Hub doesn\u2019t give investment advice.</p>`;
  }
  function invEdit(id2) {
    const p = P2();
    const a = p.invest.find((x) => x.id === id2) || { type: "401k", owner: "ours" };
    H().openForm({
      title: id2 ? a.name : "Add an investment account",
      fields: [
        { k: "name", label: "Name", value: a.name, req: 1, ph: "Fidelity 401(k)" },
        { k: "type", label: "Type", type: "select", value: a.type, options: INV_TYPES },
        { k: "owner", label: "Whose", type: "select", value: a.owner || "ours", options: owners() },
        { k: "for", label: "For (optional)", value: a.for || "", ph: "Mia\u2019s college" },
        { k: "bal", label: "Balance ($)", type: "number", value: a.bal, req: 1 },
        { k: "contrib", label: "Monthly contribution ($, optional)", type: "number", value: a.contrib },
        { k: "goal", label: "Goal ($, optional)", type: "number", value: a.goal },
        { k: "by", label: "Goal year (optional)", type: "number", value: a.by }
      ],
      onSave: (v) => {
        const o = { name: v.name, type: v.type, owner: v.owner, for: v.for, bal: num(v.bal), contrib: num(v.contrib) || "", goal: num(v.goal) || "", by: v.by, asof: dstr(today()) };
        if (id2) Object.assign(a, o);
        else p.invest.push({ id: uid(), ...o });
        snapshot();
      },
      onDelete: id2 ? () => {
        p.invest = p.invest.filter((x) => x.id !== id2);
        snapshot();
      } : null
    });
  }
  function invUpdate() {
    const p = P2();
    const list = p.invest.slice(0, 15);
    H().openForm({
      title: "Update balances",
      note: "Copy today\u2019s balances from your statements or apps.",
      fields: list.map((a) => ({ k: a.id, label: a.name, type: "number", value: a.bal })),
      onSave: (v) => {
        for (const a of list) if (v[a.id] !== "") {
          a.bal = num(v[a.id]);
          a.asof = dstr(today());
        }
        snapshot();
      }
    });
  }
  var SCHED_E = ["Advertising", "Auto and travel", "Cleaning and maintenance", "Commissions", "Insurance", "Legal and professional fees", "Management fees", "Mortgage interest", "Other interest", "Repairs", "Supplies", "Taxes", "Utilities", "HOA", "Other"];
  var ym = (d) => dstr(d).slice(0, 7);
  function rentDue(t, month) {
    const [y, m] = month.split("-").map(Number);
    const dim = new Date(y, m, 0).getDate();
    return new Date(y, m - 1, Math.min(+t.day || 1, dim));
  }
  function rentState(r, t, month) {
    const k = `${r.id}|${t.id}|${month}`;
    const l = P2().rentLog[k];
    if (l && l.paid) return { k, s: num(l.amt) < num(t.rent) ? "partial" : "paid", l };
    const due = rentDue(t, month), late = (today() - due) / 864e5 > (+t.grace || 3);
    return { k, s: late ? "late" : today() >= due ? "due" : "upcoming", due };
  }
  function yearTotals(year, propId) {
    const p = P2();
    const tx = p.rentTx.filter((x) => x.date.slice(0, 4) === String(year) && (!propId || x.prop === propId));
    const income = tx.filter((x) => x.kind === "income").reduce((s2, x) => s2 + num(x.amt), 0);
    const cats = {};
    for (const x of tx.filter((x2) => x2.kind === "expense")) cats[x.cat] = (cats[x.cat] || 0) + num(x.amt);
    const exp = Object.values(cats).reduce((a, b) => a + b, 0);
    return { income, exp, net: income - exp, cats };
  }
  function vRentals() {
    if (!canUse("rentals")) return locked3("rentals");
    const p = P2(), month = ym(today()), y = today().getFullYear(), tot = yearTotals(y);
    const rows = [];
    for (const r of p.props) for (const t of r.tenants || []) rows.push({ r, t, st: rentState(r, t, month) });
    const lab = { paid: "Paid", partial: "Partly paid", late: "Late", due: "Due today", upcoming: "Upcoming" };
    return `${trialNote3("rentals")}<section class="sec"><div class="figs pxfigs"><div class="fig"><span class="l">Rent this month</span><span class="n num">${money(rows.reduce((s2, x) => s2 + num(x.t.rent), 0))}</span></div><div class="fig"><span class="l">Collected</span><span class="n num">${money(rows.filter((x) => x.st.l).reduce((s2, x) => s2 + num(x.st.l.amt), 0))}</span></div><div class="fig"><span class="l">${y} net so far</span><span class="n num">${money(tot.net)}</span></div><div class="fig"><span class="l">${y} expenses</span><span class="n num">${money(tot.exp)}</span></div></div></section>
    <section class="sec"><div class="sh"><h2>Rent for ${MON[today().getMonth()]}</h2></div>${rows.length ? `<div class="list">${rows.map(({ r, t, st: st2 }) => `<div class="item"><span class="grow"><b>${esc(t.name)}</b><span class="sub" style="display:block">${esc(r.name)} \xB7 ${money(t.rent)} due ${fmtD(rentDue(t, month))}</span></span><span class="tag ${st2.s === "late" ? "due" : ""}">${lab[st2.s]}</span>${st2.s === "paid" ? `<button class="btn sm" data-act="pxRentUndo" data-id="${st2.k}">Undo</button>` : `<button class="btn sm pri" data-act="pxRentPaid" data-id="${st2.k}">Mark paid</button>`}</div>`).join("")}</div>` : '<p class="empty">Add a property and its tenants to track rent.</p>'}</section>
    <section class="sec"><div class="sh"><h2>Properties</h2><button class="btn sm pri" data-act="pxPropEdit">+ Property</button></div>
    ${p.props.map((r) => {
      const t = yearTotals(y, r.id);
      const eq = num(r.value) - num(r.loanBal);
      return `<div class="card"><div class="sh"><h3>${esc(r.name)}</h3><button class="btn sm" data-act="pxPropEdit" data-id="${r.id}">Edit</button></div>
      <p class="sub">${r.value ? "Worth about " + money(r.value) + (r.loanBal ? " \xB7 owe " + money(r.loanBal) + " \xB7 equity " + money(eq) : "") : ""}</p>
      <p class="sub">${y}: rent ${money(t.income)} \xB7 expenses ${money(t.exp)} \xB7 <b>net ${money(t.net)}</b></p>
      ${(r.tenants || []).map((tn) => `<p class="sub">\u{1F464} ${esc(tn.name)} \xB7 ${money(tn.rent)}/mo${tn.leaseEnd ? " \xB7 lease ends " + fmtD(parseD(tn.leaseEnd)) + " " + tn.leaseEnd.slice(0, 4) : ""} <button class="btn link sm" data-act="pxTenantEdit" data-id="${r.id}|${tn.id}">Edit</button></p>`).join("")}
      <div class="row" style="margin-top:8px"><button class="btn sm" data-act="pxTenantEdit" data-id="${r.id}|">+ Tenant</button><button class="btn sm" data-act="pxTxEdit" data-id="|${r.id}">+ Expense</button></div></div>`;
    }).join("")}</section>
    <section class="sec"><div class="sh"><h2>Recent income and expenses</h2><button class="btn sm" data-act="pxTxEdit" data-id="">+ Add</button></div>${p.rentTx.length ? `<div class="list">${p.rentTx.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15).map((x) => `<button class="item" data-act="pxTxEdit" data-id="${x.id}"><span class="when">${fmtD(parseD(x.date))}</span><span class="grow">${esc(x.kind === "income" ? "Rent" : x.cat)}<span class="sub" style="display:block">${esc((p.props.find((r) => r.id === x.prop) || {}).name || "")}${x.vendor ? " \xB7 " + esc(x.vendor) : ""}</span></span><span class="num">${x.kind === "income" ? "+" : "\u2212"}${money(x.amt)}</span></button>`).join("")}</div>` : '<p class="empty">Repairs, insurance, taxes and other costs show here.</p>'}</section>
    <section class="sec"><div class="sh"><h2>Tax time</h2></div><div class="card"><p>Income and expenses for each property, grouped by the categories on IRS Schedule E \u2014 ready for you or your tax preparer.</p><div class="row" style="margin-top:10px"><button class="btn sm pri" data-act="pxRentExport" data-id="${y}">Export ${y}</button><button class="btn sm" data-act="pxRentExport" data-id="${y - 1}">Export ${y - 1}</button></div><p class="sub small" style="margin-top:8px">A summary of what you entered \u2014 not tax advice.</p></div></section>
    <section class="sec"><div class="sh"><h2>Vendors</h2><button class="btn sm" data-act="pxVendorEdit">+ Vendor</button></div>${p.vendors.length ? `<div class="list">${p.vendors.map((v) => `<button class="item" data-act="pxVendorEdit" data-id="${v.id}"><span class="grow"><b>${esc(v.name)}</b><span class="sub" style="display:block">${esc(v.trade || "")}${v.phone ? " \xB7 " + esc(v.phone) : ""}</span></span></button>`).join("")}</div>` : '<p class="empty">Plumber, electrician, handyman \u2014 keep them in one place.</p>'}</section>`;
  }
  function propEdit(id2) {
    const p = P2();
    const r = p.props.find((x) => x.id === id2) || {};
    H().openForm({
      title: id2 ? r.name : "Add a rental property",
      fields: [
        { k: "name", label: "Name or address", value: r.name, req: 1, ph: "412 Oak St" },
        { k: "value", label: "Estimated value ($)", type: "number", value: r.value },
        { k: "loanBal", label: "Mortgage balance ($)", type: "number", value: r.loanBal },
        { k: "pay", label: "Mortgage payment ($/month)", type: "number", value: r.pay },
        { k: "payDay", label: "Mortgage due day", type: "number", value: r.payDay },
        { k: "tax", label: "Property tax ($/year)", type: "number", value: r.tax },
        { k: "ins", label: "Insurance ($/year)", type: "number", value: r.ins },
        { k: "hoa", label: "HOA ($/month)", type: "number", value: r.hoa },
        { k: "tobills", label: "Add the mortgage and HOA to my bills in Money", type: "check", value: !!r.tobills },
        { k: "note", label: "Notes", type: "textarea", value: r.note || "", ph: "Lender, insurance policy, gate code for vendors\u2026" }
      ],
      onSave: (v) => {
        const o = { name: v.name, value: num(v.value) || "", loanBal: num(v.loanBal) || "", pay: num(v.pay) || "", payDay: +v.payDay || "", tax: num(v.tax) || "", ins: num(v.ins) || "", hoa: num(v.hoa) || "", tobills: !!v.tobills, note: v.note };
        const rid2 = id2 || uid();
        if (id2) Object.assign(r, o);
        else p.props.push({ id: rid2, tenants: [], ...o });
        const s2 = S2();
        s2.bills = (s2.bills || []).filter((b) => b.prop !== rid2);
        if (o.tobills) {
          if (o.pay) s2.bills.push({ id: "b_" + uid(), kind: "bill", name: `${o.name} \u2013 mortgage`, prov: "", amt: o.pay, day: o.payDay || 1, cal: true, prop: rid2 });
          if (o.hoa) s2.bills.push({ id: "b_" + uid(), kind: "bill", name: `${o.name} \u2013 HOA`, prov: "", amt: o.hoa, day: 1, cal: true, prop: rid2 });
        }
        snapshot();
      },
      onDelete: id2 ? () => {
        p.props = p.props.filter((x) => x.id !== id2);
        S2().bills = (S2().bills || []).filter((b) => b.prop !== id2);
        S2().income = (S2().income || []).filter((i) => i.prop !== id2);
        snapshot();
      } : null
    });
  }
  function tenantEdit(v0) {
    const [rid2, tid] = v0.split("|");
    const r = P2().props.find((x) => x.id === rid2);
    if (!r) return;
    r.tenants = r.tenants || [];
    const t = r.tenants.find((x) => x.id === tid) || { day: 1, grace: 3 };
    H().openForm({
      title: tid ? t.name : "Add a tenant",
      note: r.name,
      fields: [
        { k: "name", label: "Tenant or unit", value: t.name, req: 1, ph: "Unit A \u2013 J. Smith" },
        { k: "rent", label: "Rent ($/month)", type: "number", value: t.rent, req: 1 },
        { k: "day", label: "Rent due day", type: "number", value: t.day },
        { k: "grace", label: "Days before it counts as late", type: "number", value: t.grace },
        { k: "leaseEnd", label: "Lease ends", type: "date", value: t.leaseEnd },
        { k: "deposit", label: "Security deposit held ($)", type: "number", value: t.deposit },
        { k: "contact", label: "Phone or email", value: t.contact || "" },
        { k: "sts", label: "Count this rent in safe to spend", type: "check", value: !!t.sts }
      ],
      onSave: (v) => {
        const o = { name: v.name, rent: num(v.rent), day: Math.min(31, Math.max(1, +v.day || 1)), grace: Math.max(0, +v.grace || 3), leaseEnd: v.leaseEnd, deposit: num(v.deposit) || "", contact: v.contact, sts: !!v.sts };
        const id2 = tid || uid();
        if (tid) Object.assign(t, o);
        else r.tenants.push({ id: id2, ...o });
        const s2 = S2();
        s2.income = (s2.income || []).filter((i) => i.tenant !== id2);
        if (o.sts) {
          const d = new Date(today().getFullYear(), today().getMonth(), o.day);
          s2.income.push({ id: "inc_" + uid(), who: "Rent", name: `${r.name} \u2013 ${o.name}`, amt: o.rent, freq: "monthly", anchor: dstr(d), cal: true, prop: r.id, tenant: id2 });
        }
      },
      onDelete: tid ? () => {
        r.tenants = r.tenants.filter((x) => x.id !== tid);
        S2().income = (S2().income || []).filter((i) => i.tenant !== tid);
      } : null
    });
  }
  function txEdit(v0) {
    const p = P2();
    const [id2, propPre] = String(v0 || "").split("|");
    const x = p.rentTx.find((t) => t.id === id2) || { kind: "expense", date: dstr(today()), cat: "Repairs", prop: propPre || (p.props[0] || {}).id };
    if (!p.props.length) {
      toast("Add a property first");
      return propEdit();
    }
    H().openForm({
      title: x.id ? "Edit entry" : "Add income or expense",
      fields: [
        { k: "kind", label: "Type", type: "select", value: x.kind, options: [["expense", "Expense"], ["income", "Income (rent, fees)"]] },
        { k: "prop", label: "Property", type: "select", value: x.prop, options: p.props.map((r) => [r.id, r.name]) },
        { k: "amt", label: "Amount ($)", type: "number", value: x.amt, req: 1 },
        { k: "date", label: "Date", type: "date", value: x.date, req: 1 },
        { k: "cat", label: "Category (for expenses)", type: "select", value: x.cat, options: SCHED_E.map((c) => [c, c]) },
        { k: "vendor", label: "Paid to / from", value: x.vendor || "", ph: "ABC Plumbing" },
        { k: "note", label: "Notes", value: x.note || "", ph: "Where the receipt is" }
      ],
      onSave: (v) => {
        const o = { kind: v.kind, prop: v.prop, amt: num(v.amt), date: v.date, cat: v.kind === "income" ? "Rent" : v.cat, vendor: v.vendor, note: v.note };
        if (x.id) Object.assign(x, o);
        else p.rentTx.push({ id: uid(), ...o });
      },
      onDelete: x.id ? () => {
        p.rentTx = p.rentTx.filter((t) => t.id !== x.id);
        for (const k in p.rentLog) if (p.rentLog[k].tx === x.id) delete p.rentLog[k];
      } : null
    });
  }
  function vendorEdit2(id2) {
    const p = P2();
    const v0 = p.vendors.find((x) => x.id === id2) || {};
    H().openForm({
      title: id2 ? v0.name : "Add a vendor",
      fields: [{ k: "name", label: "Name", value: v0.name, req: 1 }, { k: "trade", label: "What they do", value: v0.trade, ph: "Plumber" }, { k: "phone", label: "Phone", value: v0.phone }, { k: "note", label: "Notes", value: v0.note || "" }],
      onSave: (v) => {
        if (id2) Object.assign(v0, v);
        else p.vendors.push({ id: uid(), ...v });
      },
      onDelete: id2 ? () => {
        p.vendors = p.vendors.filter((x) => x.id !== id2);
      } : null
    });
  }
  function rentCSV(year) {
    const p = P2();
    const q3 = (s2) => '"' + String(s2 ?? "").replace(/"/g, '""') + '"';
    const lines = [["Property", "Line", "Amount"].map(q3).join(",")];
    for (const r of p.props) {
      const t = yearTotals(year, r.id);
      lines.push([r.name, "Rents received", t.income.toFixed(2)].map(q3).join(","));
      for (const c of SCHED_E) if (t.cats[c]) lines.push([r.name, c, t.cats[c].toFixed(2)].map(q3).join(","));
      lines.push([r.name, "Total expenses", t.exp.toFixed(2)].map(q3).join(","));
      lines.push([r.name, "Net", t.net.toFixed(2)].map(q3).join(","));
    }
    lines.push("");
    lines.push(["Date", "Property", "Type", "Category", "Amount", "Paid to/from", "Notes"].map(q3).join(","));
    for (const x of p.rentTx.filter((x2) => x2.date.slice(0, 4) === String(year)).sort((a, b) => a.date.localeCompare(b.date))) lines.push([x.date, (p.props.find((r) => r.id === x.prop) || {}).name, x.kind, x.cat, x.amt, x.vendor, x.note].map(q3).join(","));
    return lines.join("\n") + "\n";
  }
  async function exportRent(year) {
    const csv = rentCSV(+year), name = `Rental income and expenses ${year}.csv`;
    if (NATIVE) {
      const w = await Filesystem.writeFile({ path: name, directory: Directory.Cache, data: csv, encoding: Encoding.UTF8 });
      await Share.share({ title: name, files: [w.uri] }).catch(() => {
      });
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      a.download = name;
      a.click();
    }
  }
  function registerMoneyPacks() {
    const H0 = H();
    H0.ICONSET.bank = H0.ICONSET.bank || "M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18";
    H0.ICONSET.chart = H0.ICONSET.chart || "M4 4v16h16M8 15l4-5 3 3 5-6";
    for (const d of [{ k: "accounts", name: "Net Worth", icon: "bank", view: vAccounts }, { k: "invest", name: "Investing", icon: "chart", view: vInvest }, { k: "rentals", name: "Rentals", icon: "key", view: vRentals }])
      if (!H0.MODX.some((m) => m.k === d.k)) H0.MODX.push({ ...d, title: d.name, on: false });
    act("pxAcctEdit", (id2) => acctEdit(id2));
    act("pxNwSave", () => {
      snapshot();
      commit();
      toast("Saved today\u2019s net worth");
    });
    act("pxInvEdit", (id2) => invEdit(id2));
    act("pxInvUpdate", () => invUpdate());
    act("pxPropEdit", (id2) => propEdit(id2));
    act("pxTenantEdit", (v) => tenantEdit(v));
    act("pxTxEdit", (v) => txEdit(v));
    act("pxVendorEdit", (id2) => vendorEdit2(id2));
    act("pxRentExport", (y) => exportRent(y));
    act("pxRentPaid", (k) => {
      const [rid2, tid, month] = k.split("|");
      const r = P2().props.find((x) => x.id === rid2), t = r && (r.tenants || []).find((x) => x.id === tid);
      if (!t) return;
      H().openForm({
        title: "Rent received",
        note: `${t.name} \xB7 ${month}`,
        fields: [{ k: "amt", label: "Amount ($)", type: "number", value: t.rent, req: 1 }, { k: "date", label: "Date received", type: "date", value: dstr(today()), req: 1 }],
        onSave: (v) => {
          const p = P2();
          const tx = { id: uid(), kind: "income", prop: rid2, amt: num(v.amt), date: v.date, cat: "Rent", vendor: t.name, note: month };
          p.rentTx.push(tx);
          p.rentLog[k] = { paid: 1, amt: num(v.amt), date: v.date, tx: tx.id };
        }
      });
    });
    act("pxRentUndo", (k) => {
      const p = P2();
      const l = p.rentLog[k];
      if (l && l.tx) p.rentTx = p.rentTx.filter((x) => x.id !== l.tx);
      delete p.rentLog[k];
      commit();
    });
    addAheadSource(() => {
      const out = [], p = P2(), month = ym(today());
      if (canUse("rentals")) for (const r of p.props) for (const t of r.tenants || []) {
        const st2 = rentState(r, t, month);
        if (st2.s === "late") out.push({ key: `rent|${st2.k}`, when: st2.due, title: `${t.name}\u2019s rent is late`, why: `${money(t.rent)} was due ${fmtD(st2.due)} \xB7 ${r.name}`, act: "tab", id: "rentals", prio: 0 });
        if (t.leaseEnd) {
          const e = parseD(t.leaseEnd), n2 = Math.round((e - today()) / 864e5);
          if (n2 >= 0 && n2 <= 60) out.push({ key: `lease|${t.id}|${t.leaseEnd}`, when: e, title: `${t.name}\u2019s lease ends ${fmtD(e)}`, why: "Renew, raise rent or list it?", act: "tab", id: "rentals", prio: n2 <= 30 ? 1 : 2 });
        }
      }
      if (canUse("invest") && p.invest.some(stale) && today().getDate() <= 10) out.push({ key: `inv|${month}`, when: null, title: "Update investment balances", why: "Your monthly statements are in.", act: "pxInvUpdate", id: "", prio: 3 });
      if (canUse("accounts") && p.accts.some(stale) && today().getDate() <= 10) out.push({ key: `acct|${month}`, when: null, title: "Update account balances", why: "A quick monthly check keeps your net worth right.", act: "tab", id: "accounts", prio: 3 });
      return out;
    });
  }

  // src/plus/packs3.js
  var P3 = () => {
    const p = PX();
    for (const k of ["chores", "pets", "petRecs", "cars", "carLog", "health", "trips", "subs", "cpExp", "cpNotes", "cpItems", "cpPerms"]) p[k] = Array.isArray(p[k]) ? p[k] : [];
    p.choreLog = p.choreLog || {};
    p.payouts = p.payouts || [];
    p.cp = p.cp || {};
    return p;
  };
  var kids = () => PX().members.filter((m) => m.role === "kid");
  var people = () => PX().members;
  var daysTo = (d) => Math.round((d - today()) / 864e5);
  var when = (d) => {
    const n2 = daysTo(d);
    return n2 < 0 ? `${-n2} day${n2 === -1 ? "" : "s"} ago` : n2 === 0 ? "today" : n2 === 1 ? "tomorrow" : n2 < 7 ? WD[d.getDay()] : fmtD(d) + (d.getFullYear() !== today().getFullYear() ? " " + d.getFullYear() : "");
  };
  var addMonths = (d, n2) => {
    const x = new Date(d);
    x.setMonth(x.getMonth() + n2);
    return x;
  };
  function locked4(k) {
    const p = PACKS.find((x) => x.k === k);
    return `<section class="card pxlocked"><h2>${esc(p.name)}</h2><p class="sub" style="margin:6px 0 12px">${esc(p.blurb)}</p><p>Your free trial has ended. Everything you added is safe and comes back when you unlock it.</p><div class="row" style="margin-top:12px"><button class="btn pri" data-act="pxBuy" data-id="${p.id}">Unlock \xB7 ${esc(p.price)}</button><button class="btn" data-act="pxPlans">All plans</button></div></section>`;
  }
  var trialNote4 = (k) => !hasPack(k) && trialInfo().active ? `<p class="note">Included free during your trial (${trialInfo().left} days left). <button class="btn link sm" data-act="pxBuy" data-id="${PACKS.find((x) => x.k === k).id}">Keep it forever</button></p>` : "";
  var needKids = () => `<div class="card"><p>Add your kids first (Settings \u2192 People in your home, and list which names are kids).</p><button class="btn sm pri" data-act="pxSetMembers">Add people</button></div>`;
  var calEvent = (title, d, kind, note, src) => S2().events.push({ id: uid(), title, kind: kind || "Event", m: d.getMonth() + 1, d: d.getDate(), sy: d.getFullYear(), y: "", rep: "none", once: true, len: 1, note: note || "", src });
  var choreOn = (c, d) => c.freq === "daily" || c.freq === "weekly" && (c.days || []).includes(d.getDay()) || c.freq === "once" && c.date === dstr(d);
  var choreKey = (c, d) => dstr(d) + "|" + c.id;
  function earned(kidId) {
    const p = P3();
    let e = 0;
    for (const k in p.choreLog) {
      const c = p.chores.find((x) => x.id === k.split("|")[1]);
      if (c && c.who === kidId) e += num(c.value);
    }
    return e;
  }
  var paidOut = (kidId) => P3().payouts.filter((x) => x.who === kidId).reduce((s2, x) => s2 + num(x.amt), 0);
  function choresLeftToday() {
    if (!canUse("chores")) return 0;
    const p = P3(), t = today();
    return p.chores.filter((c) => choreOn(c, t) && !p.choreLog[choreKey(c, t)]).length;
  }
  function vChores() {
    if (!canUse("chores")) return locked4("chores");
    const p = P3(), t = today(), K12 = kids();
    if (!K12.length) return trialNote4("chores") + needKids();
    return `${trialNote4("chores")}${K12.map((k) => {
      const list = p.chores.filter((c) => c.who === k.id && choreOn(c, t));
      const bal = earned(k.id) - paidOut(k.id);
      const weekDone = Object.keys(p.choreLog).filter((x) => {
        const c = p.chores.find((y) => y.id === x.split("|")[1]);
        return c && c.who === k.id && parseD(x.split("|")[0]) >= addDays(t, -6);
      }).length;
      return `<section class="sec"><div class="sh"><h2 style="color:${esc(k.color || "inherit")}">${esc(k.name)}</h2><span class="tag">${money(bal)} saved</span></div><div class="list">${list.map((c) => {
        const done = !!p.choreLog[choreKey(c, t)];
        return `<div class="item"><button class="chk" aria-pressed="${done}" data-act="pxChoreDo" data-id="${c.id}" aria-label="${esc(c.title)} done"></button><span class="grow ${done ? "done" : ""}">${esc(c.title)}</span>${num(c.value) ? `<span class="sub num">${money(c.value)}</span>` : ""}</div>`;
      }).join("") || '<div class="item sub">No chores today \u{1F389}</div>'}</div>
    <p class="sub" style="margin-top:6px">${weekDone} done this week \xB7 <button class="btn link sm" data-act="pxPayout" data-id="${k.id}">Pay out allowance</button></p></section>`;
    }).join("")}
    <section class="sec"><div class="sh"><h2>All chores</h2><button class="btn sm pri" data-act="pxChoreEdit">+ Chore</button></div><div class="list">${p.chores.map((c) => `<button class="item" data-act="pxChoreEdit" data-id="${c.id}"><span class="grow"><b>${esc(c.title)}</b><span class="sub" style="display:block">${esc(memberName(c.who))} \xB7 ${c.freq === "daily" ? "every day" : c.freq === "weekly" ? (c.days || []).map((d) => WD[d].slice(0, 3)).join(", ") : "once on " + c.date}</span></span>${num(c.value) ? `<span class="num">${money(c.value)}</span>` : ""}</button>`).join("") || '<div class="item sub">Add chores and what each one earns.</div>'}</div></section>`;
  }
  function choreEdit(id2) {
    const p = P3();
    const c = p.chores.find((x) => x.id === id2) || { freq: "daily", days: [], who: (kids()[0] || {}).id, value: 0.5 };
    H().openForm({
      title: id2 ? c.title : "Add a chore",
      fields: [
        { k: "title", label: "Chore", value: c.title, req: 1, ph: "Make bed, feed the dog" },
        { k: "who", label: "Who", type: "select", value: c.who, options: people().map((m) => [m.id, m.name]) },
        { k: "freq", label: "How often", type: "select", value: c.freq, options: [["daily", "Every day"], ["weekly", "Certain days"], ["once", "Just once"]] },
        ...WD.map((d, i) => ({ k: "d" + i, label: d, type: "check", value: (c.days || []).includes(i) })),
        { k: "date", label: "Date (if just once)", type: "date", value: c.date || dstr(today()) },
        { k: "value", label: "Earns ($, optional)", type: "number", value: c.value }
      ],
      onSave: (v) => {
        const o = { title: v.title, who: v.who, freq: v.freq, days: WD.map((d, i) => v["d" + i] ? i : -1).filter((i) => i >= 0), date: v.date, value: num(v.value) };
        if (o.freq === "weekly" && !o.days.length) o.days = [today().getDay()];
        if (id2) Object.assign(c, o);
        else p.chores.push({ id: uid(), ...o });
      },
      onDelete: id2 ? () => {
        p.chores = p.chores.filter((x) => x.id !== id2);
      } : null
    });
  }
  function vPets() {
    if (!canUse("pets")) return locked4("pets");
    const p = P3();
    return `${trialNote4("pets")}<section class="sec"><div class="sh"><h2>Pets</h2><button class="btn sm pri" data-act="pxPetEdit">+ Pet</button></div>
    ${p.pets.map((a) => {
      const recs = p.petRecs.filter((r) => r.pet === a.id).sort((x, y) => (x.next || "9").localeCompare(y.next || "9"));
      return `<div class="card"><div class="sh"><h3>${esc(a.name)} <span class="sub">${esc(a.kind || "")}</span></h3><button class="btn sm" data-act="pxPetEdit" data-id="${a.id}">Edit</button></div>
      ${a.food ? `<p class="sub"><b>Food:</b> ${esc(a.food)}</p>` : ""}${a.meds ? `<p class="sub"><b>Medicine:</b> ${esc(a.meds)}</p>` : ""}${a.vet ? `<p class="sub"><b>Vet:</b> ${esc(a.vet)}</p>` : ""}
      ${recs.length ? `<div class="list" style="margin-top:8px">${recs.map((r) => {
        const n2 = r.next && parseD(r.next);
        return `<button class="item" data-act="pxPetRec" data-id="${a.id}|${r.id}"><span class="grow">${esc(r.what)}<span class="sub" style="display:block">${r.date ? "last " + fmtD(parseD(r.date)) : ""}</span></span>${n2 ? `<span class="tag ${daysTo(n2) <= 30 ? "due" : ""}">due ${when(n2)}</span>` : ""}</button>`;
      }).join("")}</div>` : ""}
      <div class="row" style="margin-top:8px"><button class="btn sm" data-act="pxPetRec" data-id="${a.id}|">+ Shot, checkup or medicine</button><button class="btn sm" data-act="pxPetVisit" data-id="${a.id}">+ Vet visit</button></div></div>`;
    }).join("") || '<div class="card"><p>Keep each pet\u2019s food, medicine, vet and vaccine dates in one place \u2014 with reminders before shots and refills are due.</p></div>'}</section>`;
  }
  function petEdit(id2) {
    const p = P3();
    const a = p.pets.find((x) => x.id === id2) || {};
    H().openForm({
      title: id2 ? a.name : "Add a pet",
      fields: [
        { k: "name", label: "Name", value: a.name, req: 1 },
        { k: "kind", label: "Kind", value: a.kind, ph: "Dog, cat\u2026" },
        { k: "bday", label: "Birthday (optional)", type: "date", value: a.bday },
        { k: "food", label: "Food and how much", value: a.food },
        { k: "meds", label: "Medicine", value: a.meds },
        { k: "vet", label: "Vet name and phone", value: a.vet },
        { k: "note", label: "Notes for a sitter", type: "textarea", value: a.note || "" }
      ],
      onSave: (v) => {
        if (id2) Object.assign(a, v);
        else {
          const nid = uid();
          p.pets.push({ id: nid, ...v });
          if (v.bday) {
            const d = parseD(v.bday);
            S2().events.push({ id: uid(), title: v.name + " \u{1F43E}", kind: "Birthday", rep: "yearly", m: d.getMonth() + 1, d: d.getDate(), y: d.getFullYear(), src: "pet:" + nid });
          }
        }
      },
      onDelete: id2 ? () => {
        p.pets = p.pets.filter((x) => x.id !== id2);
        p.petRecs = p.petRecs.filter((r) => r.pet !== id2);
      } : null
    });
  }
  function petRec(v0) {
    const [pid, rid2] = v0.split("|");
    const p = P3();
    const r = p.petRecs.find((x) => x.id === rid2) || { every: 12 };
    H().openForm({
      title: rid2 ? r.what : "Add a shot, checkup or medicine",
      fields: [{ k: "what", label: "What", value: r.what, req: 1, ph: "Rabies shot, heartworm pill, annual checkup" }, { k: "date", label: "Last done", type: "date", value: r.date || dstr(today()) }, { k: "every", label: "Repeats every how many months (0 = once)", type: "number", value: r.every }],
      onSave: (v) => {
        const last = parseD(v.date);
        const o = { pet: pid, what: v.what, date: v.date, every: Math.max(0, +v.every || 0), next: last && +v.every ? dstr(addMonths(last, +v.every)) : "" };
        if (rid2) Object.assign(r, o);
        else p.petRecs.push({ id: uid(), ...o });
      },
      onDelete: rid2 ? () => {
        p.petRecs = p.petRecs.filter((x) => x.id !== rid2);
      } : null
    });
  }
  function petVisit(pid) {
    const a = P3().pets.find((x) => x.id === pid);
    if (!a) return;
    H().openForm({
      title: "Vet visit for " + a.name,
      fields: [{ k: "date", label: "Date", type: "date", req: 1 }, { k: "time", label: "Time", ph: "10:30" }, { k: "why", label: "Reason", ph: "Checkup" }],
      onSave: (v) => {
        const d = parseD(v.date);
        if (d) {
          calEvent(`${a.name}: vet${v.why ? " \u2013 " + v.why : ""}${v.time ? " @" + v.time : ""}`, d, "Appointment", a.vet || "", "pet:" + pid);
          toast("Added to the calendar");
        }
      }
    });
  }
  function carDue(c) {
    const out = [];
    const log = P3().carLog.filter((l) => l.car === c.id);
    for (const s2 of c.services || []) {
      const last = log.filter((l) => l.what === s2.what).sort((a, b) => b.date.localeCompare(a.date))[0];
      const byDate = last && s2.months ? addMonths(parseD(last.date), +s2.months) : null;
      const byMiles = last && s2.miles && last.miles ? +last.miles + +s2.miles : null;
      out.push({ s: s2, last, byDate, byMiles, due: byDate && daysTo(byDate) <= 14 || byMiles && num(c.miles) >= byMiles - 300 });
    }
    return out;
  }
  function vCars() {
    if (!canUse("cars")) return locked4("cars");
    const p = P3();
    return `${trialNote4("cars")}<section class="sec"><div class="sh"><h2>Vehicles</h2><button class="btn sm pri" data-act="pxCarEdit">+ Vehicle</button></div>
    ${p.cars.map((c) => {
      const dues = carDue(c);
      const yr = [["Registration", c.reg], ["Insurance renews", c.ins], ["Inspection", c.insp]].filter((x) => x[1]);
      return `<div class="card"><div class="sh"><h3>${esc(c.name)}</h3><button class="btn sm" data-act="pxCarEdit" data-id="${c.id}">Edit</button></div>
      <p class="sub">${num(c.miles) ? num(c.miles).toLocaleString() + " miles" : ""}${c.plate ? " \xB7 " + esc(c.plate) : ""} <button class="btn link sm" data-act="pxCarMiles" data-id="${c.id}">Update miles</button></p>
      ${yr.length ? `<p class="sub">${yr.map(([l, d]) => `${l}: <b>${when(parseD(d))}</b>`).join(" \xB7 ")}</p>` : ""}
      ${dues.length ? `<div class="list" style="margin-top:8px">${dues.map((x) => `<div class="item"><span class="grow">${esc(x.s.what)}<span class="sub" style="display:block">${x.last ? "last " + fmtD(parseD(x.last.date)) + " " + x.last.date.slice(0, 4) + (x.last.miles ? " at " + num(x.last.miles).toLocaleString() + " mi" : "") : "tap Done when you last had it done"}${x.byDate ? " \xB7 next by " + fmtD(x.byDate) : ""}${x.byMiles ? " or " + x.byMiles.toLocaleString() + " mi" : ""}</span></span>${x.due ? '<span class="tag due">due</span>' : ""}<button class="btn sm" data-act="pxCarLog" data-id="${c.id}|${esc(x.s.what)}">Done</button></div>`).join("")}</div>` : ""}
      <div class="row" style="margin-top:8px"><button class="btn sm" data-act="pxCarLog" data-id="${c.id}|">+ Service or repair</button></div>
      ${p.carLog.filter((l) => l.car === c.id).length ? `<details class="pxhelp"><summary>Service history</summary>${p.carLog.filter((l) => l.car === c.id).sort((a, b) => b.date.localeCompare(a.date)).map((l) => `<p>${fmtD(parseD(l.date))} ${l.date.slice(0, 4)} \xB7 ${esc(l.what)}${l.cost ? " \xB7 " + money(l.cost) : ""}${l.shop ? " \xB7 " + esc(l.shop) : ""}</p>`).join("")}</details>` : ""}</div>`;
    }).join("") || '<div class="card"><p>Oil changes, tires, registration and insurance for every car \u2014 with reminders by date or by miles.</p></div>'}</section>`;
  }
  var CAR_SERVICES = [["Oil change", 6, 5e3], ["Tire rotation", 6, 6e3], ["Air filter", 12, 15e3], ["Brake check", 12, 12e3], ["Wiper blades", 12, 0]];
  function carEdit(id2) {
    const p = P3();
    const c = p.cars.find((x) => x.id === id2) || { services: CAR_SERVICES.map(([what, months, miles]) => ({ what, months, miles })) };
    H().openForm({
      title: id2 ? c.name : "Add a vehicle",
      fields: [
        { k: "name", label: "Name", value: c.name, req: 1, ph: "2019 Honda Pilot" },
        { k: "plate", label: "Plate (optional)", value: c.plate },
        { k: "miles", label: "Current miles", type: "number", value: c.miles },
        { k: "reg", label: "Registration due", type: "date", value: c.reg },
        { k: "ins", label: "Insurance renews", type: "date", value: c.ins },
        { k: "insp", label: "Inspection due (if your state has one)", type: "date", value: c.insp },
        { k: "note", label: "Notes", value: c.note || "", ph: "Tire size, oil type, VIN" }
      ],
      onSave: (v) => {
        const o = { name: v.name, plate: v.plate, miles: num(v.miles) || "", reg: v.reg, ins: v.ins, insp: v.insp, note: v.note };
        if (id2) Object.assign(c, o);
        else p.cars.push({ id: uid(), services: c.services, ...o });
      },
      onDelete: id2 ? () => {
        p.cars = p.cars.filter((x) => x.id !== id2);
        p.carLog = p.carLog.filter((l) => l.car !== id2);
      } : null
    });
  }
  function carLog(v0) {
    const [cid, what] = v0.split("|");
    const c = P3().cars.find((x) => x.id === cid);
    if (!c) return;
    H().openForm({
      title: "Service for " + c.name,
      fields: [{ k: "what", label: "What was done", value: what || "", req: 1 }, { k: "date", label: "Date", type: "date", value: dstr(today()), req: 1 }, { k: "miles", label: "Miles", type: "number", value: c.miles }, { k: "cost", label: "Cost ($)", type: "number" }, { k: "shop", label: "Where", ph: "Jiffy Lube" }],
      onSave: (v) => {
        P3().carLog.push({ id: uid(), car: cid, what: v.what, date: v.date, miles: num(v.miles) || "", cost: num(v.cost) || "", shop: v.shop });
        if (num(v.miles) > num(c.miles)) c.miles = num(v.miles);
        if (!(c.services || []).some((s2) => s2.what === v.what) && what === "") {
        }
      }
    });
  }
  function vHealth() {
    if (!canUse("health")) return locked4("health");
    const p = P3(), ms = people();
    if (!ms.length) return trialNote4("health") + needKids().replace("your kids", "the people in your home");
    return `${trialNote4("health")}${ms.map((m) => {
      const h = p.health.find((x) => x.who === m.id) || {};
      const checkup = h.checkup ? addMonths(parseD(h.checkup), 12) : null;
      const dent = h.dentist ? addMonths(parseD(h.dentist), 6) : null;
      return `<section class="sec"><div class="sh"><h2>${esc(m.name)}</h2><button class="btn sm" data-act="pxHealthEdit" data-id="${m.id}">Edit</button></div><div class="card">
      ${h.allergies ? `<p><b>Allergies:</b> ${esc(h.allergies)}</p>` : ""}${h.meds ? `<p><b>Medicines:</b> ${esc(h.meds)}</p>` : ""}${h.conditions ? `<p><b>Conditions:</b> ${esc(h.conditions)}</p>` : ""}${h.doctor ? `<p class="sub"><b>Doctor:</b> ${esc(h.doctor)}</p>` : ""}${h.blood ? `<p class="sub"><b>Blood type:</b> ${esc(h.blood)}</p>` : ""}
      <p class="sub">${checkup ? `Next checkup <b>${when(checkup)}</b>` : "Add the last checkup date to get a reminder"}${dent ? ` \xB7 next dentist <b>${when(dent)}</b>` : ""}</p>
      ${h.about ? `<details class="pxhelp"><summary>All about me</summary><p class="pre">${esc(h.about)}</p></details>` : ""}${h.shots ? `<details class="pxhelp"><summary>Vaccines and records</summary><p class="pre">${esc(h.shots)}</p></details>` : ""}
      ${healthExtras(m.id, h)}
      <div class="row" style="margin-top:8px"><button class="btn sm" data-act="pxHealthAppt" data-id="${m.id}">+ Appointment</button><button class="btn sm" data-act="pxMed" data-id="${m.id}|">+ Medicine</button><button class="btn sm" data-act="pxVax" data-id="${m.id}|">+ Vaccine due</button><button class="btn sm" data-act="pxAuth" data-id="${m.id}|">+ Insurance approval</button></div></div></section>`;
    }).join("")}
    <p class="sub small" style="margin-top:12px">Everyone in your household can see this. It\u2019s for your records \u2014 not medical advice.</p>`;
  }
  var hrec = (who) => {
    const p = P3();
    let h = p.health.find((x) => x.who === who);
    if (!h) {
      h = { who };
      p.health.push(h);
    }
    for (const k of ["medsList", "vax", "auths"]) h[k] = Array.isArray(h[k]) ? h[k] : [];
    return h;
  };
  function healthExtras(who, h0) {
    const h = hrec(who);
    const rows = [];
    if (h.medsList.length) rows.push(`<h3 class="pxgh">Medicines</h3><div class="list">${h.medsList.map((x) => {
      const r = parseD(x.refill);
      return `<div class="item"><button class="grow pxlink" data-act="pxMed" data-id="${who}|${x.id}"><b>${esc(x.name)}</b><span class="sub" style="display:block">${[x.dose, x.times, x.pharmacy].filter(Boolean).map(esc).join(" \xB7 ")}</span></button>${r ? `<span class="tag ${daysTo(r) <= 3 ? "due" : ""}">refill ${when(r)}</span><button class="btn sm" data-act="pxMedRefilled" data-id="${who}|${x.id}">Refilled</button>` : ""}</div>`;
    }).join("")}</div>`);
    const vx = h.vax.filter((x) => !x.done);
    if (h.vax.length) rows.push(`<h3 class="pxgh">Vaccines</h3><div class="list">${vx.map((x) => `<button class="item" data-act="pxVax" data-id="${who}|${x.id}"><span class="grow">${esc(x.name)}</span><span class="tag ${parseD(x.due) && daysTo(parseD(x.due)) <= 30 ? "due" : ""}">${x.due ? "due " + when(parseD(x.due)) : "no date"}</span></button>`).join("")}${h.vax.filter((x) => x.done).length ? `<p class="sub" style="padding:6px 0">Done: ${h.vax.filter((x) => x.done).map((x) => esc(x.name) + (x.doneOn ? " (" + esc(x.doneOn.slice(0, 7)) + ")" : "")).join(", ")}</p>` : ""}</div>`);
    if (h.auths.length) rows.push(`<h3 class="pxgh">Insurance approvals</h3><div class="list">${h.auths.map((x) => {
      const u2 = parseD(x.until);
      return `<button class="item" data-act="pxAuth" data-id="${who}|${x.id}"><span class="grow"><b>${esc(x.what)}</b><span class="sub" style="display:block">${[x.insurer, x.ref && "ref " + x.ref, x.visits && x.visits + " visits approved"].filter(Boolean).map(esc).join(" \xB7 ")}</span></span>${u2 ? `<span class="tag ${daysTo(u2) <= 30 ? "due" : ""}">${daysTo(u2) < 0 ? "expired" : "good to " + fmtD(u2)}</span>` : ""}</button>`;
    }).join("")}</div>`);
    return rows.join("");
  }
  function medEdit(v0) {
    const [who, id2] = v0.split("|");
    const h = hrec(who);
    const x = h.medsList.find((m) => m.id === id2) || { supply: 30 };
    H().openForm({
      title: id2 ? x.name : "Medicine for " + memberName(who),
      note: "For your records and refill reminders. Follow the label or prescriber for how much to give.",
      fields: [
        { k: "name", label: "Medicine", value: x.name, req: 1 },
        { k: "dose", label: "Dose (as prescribed)", value: x.dose },
        { k: "times", label: "When it\u2019s taken", value: x.times, ph: "Morning and bedtime" },
        { k: "refill", label: "Next refill", type: "date", value: x.refill },
        { k: "supply", label: "Days each refill lasts", type: "number", value: x.supply },
        { k: "pharmacy", label: "Pharmacy", value: x.pharmacy },
        { k: "by", label: "Prescribed by", value: x.by }
      ],
      onSave: (v) => {
        const o = { ...v, supply: Math.max(1, +v.supply || 30) };
        if (id2) Object.assign(x, o);
        else h.medsList.push({ id: uid(), ...o });
      },
      onDelete: id2 ? () => {
        h.medsList = h.medsList.filter((m) => m.id !== id2);
      } : null
    });
  }
  function vaxEdit(v0) {
    const [who, id2] = v0.split("|");
    const h = hrec(who);
    const x = h.vax.find((m) => m.id === id2) || {};
    H().openForm({
      title: id2 ? x.name : "Vaccine due for " + memberName(who),
      note: "Add the dates from your doctor\u2019s schedule and you\u2019ll get a reminder.",
      fields: [{ k: "name", label: "Vaccine", value: x.name, req: 1, ph: "Flu shot, 4-year shots" }, { k: "due", label: "Due", type: "date", value: x.due }, { k: "done", label: "Done", type: "check", value: !!x.done }, { k: "doneOn", label: "Date given", type: "date", value: x.doneOn }],
      onSave: (v) => {
        if (id2) Object.assign(x, v);
        else h.vax.push({ id: uid(), ...v });
      },
      onDelete: id2 ? () => {
        h.vax = h.vax.filter((m) => m.id !== id2);
      } : null
    });
  }
  function authEdit(v0) {
    const [who, id2] = v0.split("|");
    const h = hrec(who);
    const x = h.auths.find((m) => m.id === id2) || {};
    H().openForm({
      title: id2 ? x.what : "Insurance approval",
      note: "Prior authorizations for therapy, medicines, equipment or procedures \u2014 with a reminder before they run out.",
      fields: [
        { k: "what", label: "What was approved", value: x.what, req: 1, ph: "Speech therapy, wheelchair, MRI" },
        { k: "insurer", label: "Insurance", value: x.insurer },
        { k: "ref", label: "Approval or reference number", value: x.ref },
        { k: "visits", label: "Visits or units approved", type: "number", value: x.visits },
        { k: "until", label: "Good until", type: "date", value: x.until },
        { k: "notes", label: "Notes", value: x.notes }
      ],
      onSave: (v) => {
        if (id2) Object.assign(x, v);
        else h.auths.push({ id: uid(), ...v });
      },
      onDelete: id2 ? () => {
        h.auths = h.auths.filter((m) => m.id !== id2);
      } : null
    });
  }
  function healthEdit(who) {
    const p = P3();
    let h = p.health.find((x) => x.who === who);
    const isNew = !h;
    h = h || { who };
    H().openForm({
      title: memberName(who),
      fields: [
        { k: "allergies", label: "Allergies", value: h.allergies },
        { k: "meds", label: "Daily medicines", value: h.meds },
        { k: "conditions", label: "Conditions", value: h.conditions },
        { k: "blood", label: "Blood type", value: h.blood },
        { k: "doctor", label: "Doctor and phone", value: h.doctor },
        { k: "checkup", label: "Last checkup", type: "date", value: h.checkup },
        { k: "dentist", label: "Last dentist cleaning", type: "date", value: h.dentist },
        { k: "shots", label: "Vaccines and records", type: "textarea", value: h.shots, ph: "Flu shot Oct 2026, Tdap 2024\u2026" },
        { k: "about", label: "All about me (for babysitters, teachers and new caregivers)", type: "textarea", value: h.about || "", ph: "How I communicate, what calms me, what upsets me, foods I eat, how I ask for help" }
      ],
      onSave: (v) => {
        Object.assign(h, v);
        if (isNew) p.health.push(h);
      }
    });
  }
  function healthAppt(who) {
    H().openForm({
      title: "Appointment for " + memberName(who),
      fields: [{ k: "what", label: "What", req: 1, ph: "Pediatrician, dentist" }, { k: "date", label: "Date", type: "date", req: 1 }, { k: "time", label: "Time", ph: "3:30" }],
      onSave: (v) => {
        const d = parseD(v.date);
        if (d) {
          calEvent(`${memberName(who)}: ${v.what}${v.time ? " @" + v.time : ""}`, d, "Appointment", "", "health:" + who);
          toast("Added to the calendar");
        }
      }
    });
  }
  var PACK_LISTS = { Basics: ["Phone chargers", "Toiletries", "Medicines", "Pajamas", "Underwear and socks", "Snacks for the car"], Beach: ["Swimsuits", "Sunscreen", "Beach towels", "Hats", "Sandals"], Cold: ["Coats", "Gloves and hats", "Boots", "Warm layers"], Kids: ["Favorite toy or blanket", "Tablet and headphones", "Kids\u2019 meds", "Extra clothes"], Flying: ["IDs and passports", "Boarding passes", "Empty water bottles"] };
  function vTrips() {
    if (!canUse("trips")) return locked4("trips");
    const p = P3();
    const list = p.trips.slice().sort((a, b) => (a.start || "").localeCompare(b.start || ""));
    return `${trialNote4("trips")}<section class="sec"><div class="sh"><h2>Trips</h2><button class="btn sm pri" data-act="pxTripEdit">+ Trip</button></div>
    ${list.map((t) => {
      const s2 = parseD(t.start), spent = (t.exp || []).reduce((a, x) => a + num(x.amt), 0), packed = (t.pack || []).filter((x) => x.done).length;
      return `<div class="card"><div class="sh"><h3>${esc(t.name)}</h3><button class="btn sm" data-act="pxTripEdit" data-id="${t.id}">Edit</button></div>
      <p class="sub">${s2 ? fmtD(s2) + (t.end ? " \u2013 " + fmtD(parseD(t.end)) : "") + " \xB7 " + (daysTo(s2) > 0 ? "in " + daysTo(s2) + " days" : daysTo(s2) === 0 ? "today!" : "done") : ""}${t.where ? " \xB7 " + esc(t.where) : ""}</p>
      ${num(t.budget) ? `<p class="sub">Spent ${money(spent)} of ${money(t.budget)}</p><div class="bar"><i class="${spent > num(t.budget) ? "over" : ""}" style="width:${Math.min(100, spent / num(t.budget) * 100)}%"></i></div>` : ""}
      <details class="pxhelp" ${daysTo(s2 || today()) <= 7 && daysTo(s2 || today()) >= 0 ? "open" : ""}><summary>Packing list (${packed}/${(t.pack || []).length})</summary>${(t.pack || []).map((x, i) => `<div class="item"><button class="chk" aria-pressed="${!!x.done}" data-act="pxTripPack" data-id="${t.id}|${i}" aria-label="${esc(x.t)} packed"></button><span class="grow ${x.done ? "done" : ""}">${esc(x.t)}</span></div>`).join("")}
      <div class="row pxchips" style="margin-top:6px">${Object.keys(PACK_LISTS).map((k) => `<button class="btn sm" data-act="pxTripAddList" data-id="${t.id}|${k}">+ ${k}</button>`).join("")}<button class="btn sm" data-act="pxTripAddItem" data-id="${t.id}">+ Item</button></div></details>
      ${t.plan ? `<details class="pxhelp"><summary>Plans and bookings</summary><p class="pre">${esc(t.plan)}</p></details>` : ""}
      <div class="row" style="margin-top:8px"><button class="btn sm" data-act="pxTripExp" data-id="${t.id}">+ Expense</button></div></div>`;
    }).join("") || '<div class="card"><p>Plan a trip: dates on the calendar, a budget, a packing list for everyone, and bookings in one place.</p></div>'}</section>`;
  }
  function tripEdit(id2) {
    const p = P3();
    const t = p.trips.find((x) => x.id === id2) || {};
    H().openForm({
      title: id2 ? t.name : "Plan a trip",
      fields: [
        { k: "name", label: "Trip", value: t.name, req: 1, ph: "Disney spring break" },
        { k: "where", label: "Where", value: t.where },
        { k: "start", label: "Leave", type: "date", value: t.start, req: 1 },
        { k: "end", label: "Return", type: "date", value: t.end },
        { k: "budget", label: "Budget ($)", type: "number", value: t.budget },
        { k: "plan", label: "Plans and bookings", type: "textarea", value: t.plan || "", ph: "Flights, hotel confirmation, reservations" }
      ],
      onSave: (v) => {
        const tid = id2 || uid();
        const o = { name: v.name, where: v.where, start: v.start, end: v.end, budget: num(v.budget) || "", plan: v.plan };
        if (id2) Object.assign(t, o);
        else p.trips.push({ id: tid, pack: PACK_LISTS.Basics.map((x) => ({ t: x })), exp: [], ...o });
        const s2 = S2();
        s2.events = s2.events.filter((e) => e.src !== "trip:" + tid);
        const sd = parseD(v.start), ed = parseD(v.end) || sd;
        if (sd) s2.events.push({ id: uid(), title: "\u2708 " + v.name, kind: "Event", m: sd.getMonth() + 1, d: sd.getDate(), sy: sd.getFullYear(), y: "", rep: "none", once: true, len: Math.max(1, Math.round((ed - sd) / 864e5) + 1), note: v.where || "", src: "trip:" + tid });
      },
      onDelete: id2 ? () => {
        p.trips = p.trips.filter((x) => x.id !== id2);
        S2().events = S2().events.filter((e) => e.src !== "trip:" + id2);
      } : null
    });
  }
  var SUB_PRESETS = [["Netflix", 15.49], ["Spotify", 11.99], ["Disney+", 9.99], ["Hulu", 9.99], ["Amazon Prime", 139, "yearly"], ["YouTube Premium", 13.99], ["Apple iCloud", 2.99], ["Gym", 30], ["Max", 16.99]];
  var perMonth = (s2) => s2.cycle === "yearly" ? num(s2.amt) / 12 : s2.cycle === "weekly" ? num(s2.amt) * 52 / 12 : num(s2.amt);
  function nextRenew(s2) {
    let d = parseD(s2.next);
    if (!d) return null;
    while (d < today()) d = s2.cycle === "yearly" ? addMonths(d, 12) : s2.cycle === "weekly" ? addDays(d, 7) : addMonths(d, 1);
    return d;
  }
  function vSubs() {
    if (!canUse("subs")) return locked4("subs");
    const p = P3(), act2 = p.subs.filter((s2) => !s2.cancelled), mo = act2.reduce((a, s2) => a + perMonth(s2), 0);
    const list = act2.map((s2) => ({ s: s2, d: nextRenew(s2) })).sort((a, b) => (a.d || 9e15) - (b.d || 9e15));
    return `${trialNote4("subs")}<section class="sec"><div class="figs pxfigs"><div class="fig"><span class="l">Each month</span><span class="n num">${money(mo)}</span></div><div class="fig"><span class="l">Each year</span><span class="n num">${money(mo * 12)}</span></div><div class="fig"><span class="l">Subscriptions</span><span class="n">${act2.length}</span></div><div class="fig"><span class="l">To review</span><span class="n">${act2.filter((s2) => s2.review).length}</span></div></div></section>
    <section class="sec"><div class="sh"><h2>Renewing next</h2><button class="btn sm pri" data-act="pxSubEdit">+ Subscription</button></div><div class="list">${list.map(({ s: s2, d }) => `<button class="item" data-act="pxSubEdit" data-id="${s2.id}"><span class="when ${d && daysTo(d) <= 7 ? "due" : ""}">${d ? when(d) : ""}</span><span class="grow"><b>${esc(s2.name)}</b>${s2.review ? ' <span class="tag due">review</span>' : ""}<span class="sub" style="display:block">${esc(s2.who ? memberName(s2.who) || s2.who : "")}${s2.card ? " \xB7 " + esc(s2.card) : ""}</span></span><span class="num">${money(s2.amt)}${s2.cycle === "yearly" ? "/yr" : s2.cycle === "weekly" ? "/wk" : "/mo"}</span></button>`).join("") || '<div class="item sub">Add every subscription \u2014 streaming, apps, memberships \u2014 and see what they really cost together.</div>'}</div>
    <h3 style="margin-top:14px">Quick add</h3><div class="row pxchips">${SUB_PRESETS.filter(([n2]) => !p.subs.some((s2) => s2.name === n2)).map(([n2]) => `<button class="btn sm" data-act="pxSubQuick" data-id="${esc(n2)}">+ ${esc(n2)}</button>`).join("")}</div></section>
    ${p.subs.some((s2) => s2.cancelled) ? `<section class="sec"><h2>Cancelled</h2><p class="sub">You\u2019re saving ${money(p.subs.filter((s2) => s2.cancelled).reduce((a, s2) => a + perMonth(s2), 0) * 12)} a year.</p></section>` : ""}`;
  }
  function subEdit(id2, preset) {
    const p = P3();
    const pr = SUB_PRESETS.find((x) => x[0] === preset);
    const s2 = p.subs.find((x) => x.id === id2) || { name: pr ? pr[0] : "", amt: pr ? pr[1] : "", cycle: pr && pr[2] || "monthly", next: dstr(today()) };
    H().openForm({
      title: id2 ? s2.name : "Add a subscription",
      fields: [
        { k: "name", label: "Name", value: s2.name, req: 1 },
        { k: "amt", label: "Price ($)", type: "number", value: s2.amt, req: 1 },
        { k: "cycle", label: "Billed", type: "select", value: s2.cycle, options: [["monthly", "Monthly"], ["yearly", "Yearly"], ["weekly", "Weekly"]] },
        { k: "next", label: "Next charge date", type: "date", value: s2.next },
        { k: "who", label: "Who uses it", value: s2.who && memberName(s2.who) || s2.who || "" },
        { k: "card", label: "Card it\u2019s on", value: s2.card, ph: "Visa ending 1234" },
        { k: "review", label: "Flag to review or cancel", type: "check", value: !!s2.review },
        { k: "cancelled", label: "I cancelled this", type: "check", value: !!s2.cancelled },
        { k: "tobills", label: "Show in my bills in Money", type: "check", value: !!s2.tobills }
      ],
      onSave: (v) => {
        const sid = id2 || uid();
        const o = { name: v.name, amt: num(v.amt), cycle: v.cycle, next: v.next, who: v.who, card: v.card, review: !!v.review, cancelled: !!v.cancelled, tobills: !!v.tobills };
        if (id2) Object.assign(s2, o);
        else p.subs.push({ id: sid, ...o });
        const st2 = S2();
        st2.bills = (st2.bills || []).filter((b) => b.sub !== sid);
        const nd = parseD(v.next);
        if (o.tobills && !o.cancelled && o.cycle === "monthly") st2.bills.push({ id: "b_" + uid(), kind: "bill", name: o.name, prov: "", amt: o.amt, day: nd ? nd.getDate() : 1, cal: true, sub: sid });
      },
      onDelete: id2 ? () => {
        p.subs = p.subs.filter((x) => x.id !== id2);
        S2().bills = (S2().bills || []).filter((b) => b.sub !== id2);
      } : null
    });
  }
  var PATTERNS = { week: ["Week on, week off", "AAAAAAABBBBBBB"], "223": ["2-2-3", "AABBAAABBAABBB"], "2255": ["2-2-5-5", "AABBAAAAABBBBB"], eow: ["Every other weekend", "AAAAAAAAAAABBB"], none: ["Not set", ""] };
  function custodyOn(d) {
    const c = P3().cp;
    const pat = (PATTERNS[c.pattern] || PATTERNS.none)[1];
    const st2 = parseD(c.start);
    if (!pat || !st2) return null;
    const ov = (c.overrides || {})[dstr(d)];
    if (ov) return ov;
    const n2 = Math.floor((d - st2) / 864e5);
    return pat[(n2 % pat.length + pat.length) % pat.length];
  }
  var pname = (x) => x === "A" ? P3().cp.a || "Parent A" : P3().cp.b || "Parent B";
  function nextHandoff() {
    const t = custodyOn(today());
    if (!t) return null;
    for (let i = 1; i <= 21; i++) {
      const d = addDays(today(), i);
      if (custodyOn(d) !== t) return { d, to: custodyOn(d) };
    }
    return null;
  }
  function vCoparent() {
    if (!canUse("coparent")) return locked4("coparent");
    const p = P3(), c = p.cp, now = custodyOn(today()), nx = nextHandoff();
    const owe = p.cpExp.reduce((s2, x) => {
      const share = num(x.amt) * (num(x.split) || 50) / 100;
      return s2 + (x.paidBy === "A" ? share : -share);
    }, 0);
    if (!c.pattern) return `${trialNote4("coparent")}<section class="sec"><div class="card"><h2>Two homes, one plan</h2><p class="sub" style="margin:6px 0 12px">See whose day it is at a glance, get a heads-up before every handoff, keep calm factual notes, and track shared costs so nobody has to keep score.</p><button class="btn pri" data-act="pxCpSetup">Set up your schedule</button></div></section>
    <section class="sec"><div class="sh"><h2>Shared expenses</h2><button class="btn sm" data-act="pxCpExp">+ Expense</button></div><p class="empty">Doctor co-pays, school fees, sports \u2014 who paid and who owes what.</p></section>`;
    return `${trialNote4("coparent")}<section class="sec"><div class="card pxnw"><span class="sub">Today the kids are with</span><span class="pxbig">${now ? esc(pname(now)) : "\u2014"}</span><span class="sub">${nx ? `Switch to ${esc(pname(nx.to))} ${when(nx.d)}` : "Set up your schedule to see handoffs"}</span>
    <div class="pxweek">${[...Array(14)].map((_, i) => {
      const d = addDays(today(), i), w = custodyOn(d);
      return `<div class="${w === "A" ? "a" : w === "B" ? "b" : ""}"><span>${WD[d.getDay()][0]}</span><b>${d.getDate()}</b></div>`;
    }).join("")}</div>
    <p class="sub small"><span class="pxdot a"></span> ${esc(c.a || "Parent A")} &nbsp; <span class="pxdot b"></span> ${esc(c.b || "Parent B")}</p>
    <div class="row" style="margin-top:8px"><button class="btn sm" data-act="pxCpSetup">${c.pattern ? "Change schedule" : "Set up schedule"}</button><button class="btn sm" data-act="pxCpSwap">Swap a day</button></div></div></section>
    <section class="sec"><div class="sh"><h2>Shared expenses</h2><button class="btn sm pri" data-act="pxCpExp">+ Expense</button></div>
    <p class="sub">${Math.abs(owe) < 0.01 ? "You\u2019re even." : `${esc(pname(owe > 0 ? "B" : "A"))} owes ${esc(pname(owe > 0 ? "A" : "B"))} <b>${money(Math.abs(owe))}</b>`} ${Math.abs(owe) >= 0.01 ? '<button class="btn link sm" data-act="pxCpSettle">Record a payment</button>' : ""}</p>
    ${p.cpExp.length ? `<div class="list">${p.cpExp.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20).map((x) => `<button class="item" data-act="pxCpExp" data-id="${x.id}"><span class="when">${fmtD(parseD(x.date))}</span><span class="grow">${esc(x.what)}<span class="sub" style="display:block">paid by ${esc(pname(x.paidBy))} \xB7 split ${x.split || 50}%</span></span><span class="num">${money(x.amt)}</span></button>`).join("")}</div>` : '<p class="empty">Doctor co-pays, school fees, sports \u2014 who paid and who owes what.</p>'}</section>
    <section class="sec"><div class="sh"><h2>Where things are</h2><button class="btn sm" data-act="pxCpItem">+ Thing</button></div>${p.cpItems.length ? `<div class="list">${p.cpItems.map((x) => `<div class="item"><button class="grow pxlink" data-act="pxCpItem" data-id="${x.id}">${esc(x.what)}</button><button class="btn sm ${x.at === "A" ? "pri" : ""}" data-act="pxCpAt" data-id="${x.id}|A">${esc(pname("A"))}</button><button class="btn sm ${x.at === "B" ? "pri" : ""}" data-act="pxCpAt" data-id="${x.id}|B">${esc(pname("B"))}</button><button class="btn sm ${x.at === "kid" ? "pri" : ""}" data-act="pxCpAt" data-id="${x.id}|kid">With them</button></div>`).join("")}</div>` : '<p class="empty">Medicine, the iPad charger, cleats, the good coat \u2014 which house is it at?</p>'}</section>
    <section class="sec"><div class="sh"><h2>Who\u2019s allowed to do what</h2><button class="btn sm" data-act="pxCpPerm">+ Person</button></div>${p.cpPerms.length ? `<div class="list">${p.cpPerms.map((x) => `<button class="item" data-act="pxCpPerm" data-id="${x.id}"><span class="grow"><b>${esc(x.who)}</b> <span class="sub">\xB7 ${esc(x.role || "")}</span><span class="sub" style="display:block">${(x.can || []).map((c2) => esc(CP_CAN.find((z) => z[0] === c2)[1])).join(", ") || "Nothing set"}</span></span></button>`).join("")}</div>` : '<p class="empty">Stepparents, grandparents, sitters: who can pick up, sign school forms or take them to the doctor. Keep signed permission papers in Papers.</p>'}</section>
    <section class="sec"><div class="card"><h3>Court-ready record</h3><p class="sub" style="margin:4px 0 10px">One document with the schedule, swapped days, shared expenses and handoff notes, with dates \u2014 calm and factual, for your lawyer or mediator.</p><button class="btn sm" data-act="pxCpExport">Share the record</button></div></section>
    <section class="sec"><div class="sh"><h2>Handoff notes</h2><button class="btn sm" data-act="pxCpNote">+ Note</button></div>${p.cpNotes.slice(-10).reverse().map((n2) => `<div class="card"><p class="sub">${fmtD(parseD(n2.date))}</p><p class="pre">${esc(n2.text)}</p></div>`).join("") || '<p class="empty">Medicine given, homework due, what they ate \u2014 a calm, factual log.</p>'}</section>`;
  }
  var CP_CAN = [["pickup", "Pick up from school"], ["medical", "Take to the doctor"], ["school", "Sign school forms"], ["travel", "Travel with them"], ["overnight", "Overnights"], ["discipline", "Set rules and consequences"]];
  function cpRecordHTML() {
    const p = P3(), c = p.cp;
    const esc22 = (s2) => esc(s2).replace(/\n/g, "<br>");
    const owe = p.cpExp.reduce((s2, x) => {
      const sh = num(x.amt) * (num(x.split) || 50) / 100;
      return s2 + (x.paidBy === "A" ? sh : -sh);
    }, 0);
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Parenting record</title><style>body{font:15px/1.5 -apple-system,system-ui,sans-serif;max-width:780px;margin:24px auto;padding:0 18px;color:#1d2a30}h2{margin:24px 0 6px;color:#0f4c5c;border-bottom:2px solid #0f4c5c}table{width:100%;border-collapse:collapse}td,th{padding:6px 8px 6px 0;border-bottom:1px solid #e3e8ea;text-align:left;vertical-align:top}.m{color:#5c6b70}</style></head><body>
  <h1>Parenting record</h1><p class="m">${esc(c.a || "Parent A")} and ${esc(c.b || "Parent B")} \xB7 prepared ${dstr(today())}. Entries are as recorded in Household Hub on the dates shown.</p>
  <h2>Schedule</h2><p>${esc((PATTERNS[c.pattern] || PATTERNS.none)[0])}${c.start ? ", starting " + esc(c.start) + " with " + esc(c.a || "Parent A") : ""}.</p>
  ${Object.keys(c.overrides || {}).length ? `<h2>Swapped days</h2><table><tr><th>Date</th><th>With</th></tr>${Object.entries(c.overrides).sort().map(([d, w]) => `<tr><td>${esc(d)}</td><td>${esc(pname(w))}</td></tr>`).join("")}</table>` : ""}
  <h2>Shared expenses</h2><table><tr><th>Date</th><th>What</th><th>Paid by</th><th>Amount</th><th>Other parent\u2019s share</th></tr>${p.cpExp.slice().sort((a, b) => a.date.localeCompare(b.date)).map((x) => `<tr><td>${esc(x.date)}</td><td>${esc(x.what)}</td><td>${esc(pname(x.paidBy))}</td><td>${money(x.amt)}</td><td>${x.split || 50}%</td></tr>`).join("")}</table><p><b>Balance:</b> ${Math.abs(owe) < 0.01 ? "even" : esc(pname(owe > 0 ? "B" : "A")) + " owes " + esc(pname(owe > 0 ? "A" : "B")) + " " + money(Math.abs(owe))}</p>
  <h2>Handoff notes</h2><table><tr><th>Date</th><th>Note</th></tr>${p.cpNotes.slice().sort((a, b) => a.date.localeCompare(b.date)).map((n2) => `<tr><td>${esc(n2.date)}</td><td>${esc22(n2.text)}</td></tr>`).join("")}</table>
  ${p.cpPerms.length ? `<h2>Permissions on file</h2><table>${p.cpPerms.map((x) => `<tr><td><b>${esc(x.who)}</b> ${esc(x.role || "")}</td><td>${(x.can || []).map((k) => esc(CP_CAN.find((z) => z[0] === k)[1])).join(", ")}</td></tr>`).join("")}</table>` : ""}
  </body></html>`;
  }
  function cpSetup() {
    const c = P3().cp;
    H().openForm({
      title: "Parenting schedule",
      note: "Pick your pattern and the first day of one of your parent\u2019s turns. You can swap single days later.",
      fields: [
        { k: "a", label: "First parent", value: c.a || "Mom", req: 1 },
        { k: "b", label: "Second parent", value: c.b || "Dad", req: 1 },
        { k: "pattern", label: "Pattern", type: "select", value: c.pattern || "week", options: Object.entries(PATTERNS).filter(([k]) => k !== "none").map(([k, v]) => [k, v[0]]) },
        { k: "start", label: "A day the first parent\u2019s turn starts (use a Monday for \u201Cevery other weekend\u201D)", type: "date", value: c.start || dstr(today()), req: 1 }
      ],
      onSave: (v) => Object.assign(c, { a: v.a, b: v.b, pattern: v.pattern, start: v.start })
    });
  }
  function cpSwap() {
    H().openForm({
      title: "Swap a day",
      fields: [{ k: "date", label: "Day", type: "date", value: dstr(today()), req: 1 }, { k: "who", label: "With", type: "select", value: "A", options: [["A", P3().cp.a || "Parent A"], ["B", P3().cp.b || "Parent B"], ["", "Back to the regular schedule"]] }],
      onSave: (v) => {
        const c = P3().cp;
        c.overrides = c.overrides || {};
        if (v.who) c.overrides[v.date] = v.who;
        else delete c.overrides[v.date];
      }
    });
  }
  function cpExp(id2) {
    const p = P3();
    const x = p.cpExp.find((e) => e.id === id2) || { paidBy: "A", split: 50, date: dstr(today()) };
    H().openForm({
      title: id2 ? x.what : "Shared expense",
      fields: [
        { k: "what", label: "What", value: x.what, req: 1, ph: "Soccer fees" },
        { k: "amt", label: "Amount ($)", type: "number", value: x.amt, req: 1 },
        { k: "date", label: "Date", type: "date", value: x.date },
        { k: "paidBy", label: "Paid by", type: "select", value: x.paidBy, options: [["A", p.cp.a || "Parent A"], ["B", p.cp.b || "Parent B"]] },
        { k: "split", label: "Other parent\u2019s share (%)", type: "number", value: x.split }
      ],
      onSave: (v) => {
        const o = { what: v.what, amt: num(v.amt), date: v.date, paidBy: v.paidBy, split: Math.max(0, Math.min(100, +v.split || 50)) };
        if (id2) Object.assign(x, o);
        else p.cpExp.push({ id: uid(), ...o });
      },
      onDelete: id2 ? () => {
        p.cpExp = p.cpExp.filter((e) => e.id !== id2);
      } : null
    });
  }
  function registerFamilyPacks() {
    const H0 = H();
    Object.assign(H0.ICONSET, {
      paw: H0.ICONSET.paw || "M7 9a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM17 9a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM4 14a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM20 14a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM12 12c-3 0-6 4-6 6.5S9 21 12 19.5S18 21 18 18.5S15 12 12 12z",
      car: H0.ICONSET.car || "M5 16h14l-1.5-6.5A2 2 0 0 0 15.6 8H8.4a2 2 0 0 0-1.9 1.5zM5 16v3M19 16v3M7.5 13h.01M16.5 13h.01",
      plane: H0.ICONSET.plane || "M3 13l7-2 4-7 2 1-2 7 6 2v2l-7-1-2 5-2-1 1-5-7-1z",
      repeat: H0.ICONSET.repeat || "M4 12a8 8 0 0 1 14-5M20 4v4h-4M20 12a8 8 0 0 1-14 5M4 20v-4h4",
      check: H0.ICONSET.check || "M5 12l4 4 10-10",
      plus: H0.ICONSET.plus || "M12 4v16M4 12h16",
      split: H0.ICONSET.split || "M12 3v18M5 8h4M15 16h4M4 4l4 4-4 4M20 12l-4 4 4 4"
    });
    const defs = [{ k: "chores", name: "Chores", icon: "check", view: vChores }, { k: "pets", name: "Pets", icon: "paw", view: vPets }, { k: "cars", name: "Vehicles", icon: "car", view: vCars }, { k: "health", name: "Health", icon: "plus", view: vHealth }, { k: "trips", name: "Trips", icon: "plane", view: vTrips }, { k: "subs", name: "Subscriptions", icon: "repeat", view: vSubs }, { k: "coparent", name: "Co-Parenting", icon: "split", view: vCoparent }];
    for (const d of defs) if (!H0.MODX.some((m) => m.k === d.k)) H0.MODX.push({ ...d, title: d.name, on: false });
    act("pxChoreEdit", (id2) => choreEdit(id2));
    act("pxChoreDo", (id2) => {
      const p = P3(), c = p.chores.find((x) => x.id === id2);
      if (!c) return;
      const k = choreKey(c, today());
      if (p.choreLog[k]) delete p.choreLog[k];
      else {
        p.choreLog[k] = 1;
        if (num(c.value)) toast(`${memberName(c.who)} earned ${money(c.value)}`);
      }
      commit();
    });
    act("pxPayout", (kid) => {
      const bal = earned(kid) - paidOut(kid);
      H().openForm({ title: "Pay out to " + memberName(kid), note: "Saved up: " + money(bal), fields: [{ k: "amt", label: "Amount paid ($)", type: "number", value: Math.max(0, Math.round(bal * 100) / 100), req: 1 }], onSave: (v) => P3().payouts.push({ id: uid(), who: kid, amt: num(v.amt), date: dstr(today()) }) });
    });
    act("pxPetEdit", (id2) => petEdit(id2));
    act("pxPetRec", (v) => petRec(v));
    act("pxPetVisit", (id2) => petVisit(id2));
    act("pxCarEdit", (id2) => carEdit(id2));
    act("pxCarLog", (v) => carLog(v));
    act("pxCarMiles", (id2) => {
      const c = P3().cars.find((x) => x.id === id2);
      if (c) H().openForm({ title: "Miles on " + c.name, fields: [{ k: "miles", label: "Current miles", type: "number", value: c.miles, req: 1 }], onSave: (v) => {
        c.miles = num(v.miles);
      } });
    });
    act("pxHealthEdit", (id2) => healthEdit(id2));
    act("pxHealthAppt", (id2) => healthAppt(id2));
    act("pxMed", (v) => medEdit(v));
    act("pxVax", (v) => vaxEdit(v));
    act("pxAuth", (v) => authEdit(v));
    act("pxMedRefilled", (v) => {
      const [who, id2] = v.split("|");
      const x = hrec(who).medsList.find((m) => m.id === id2);
      if (x) {
        x.refill = dstr(addDays(today(), +x.supply || 30));
        commit();
        toast("Next refill " + fmtD(parseD(x.refill)));
      }
    });
    act("pxTripEdit", (id2) => tripEdit(id2));
    act("pxTripPack", (v) => {
      const [id2, i] = v.split("|");
      const t = P3().trips.find((x) => x.id === id2);
      if (t && t.pack[+i]) {
        t.pack[+i].done = !t.pack[+i].done;
        commit();
      }
    });
    act("pxTripAddList", (v) => {
      const [id2, k] = v.split("|");
      const t = P3().trips.find((x) => x.id === id2);
      if (!t) return;
      for (const x of PACK_LISTS[k] || []) if (!t.pack.some((y) => y.t === x)) t.pack.push({ t: x });
      commit();
    });
    act("pxTripAddItem", (id2) => {
      const t = P3().trips.find((x) => x.id === id2);
      if (t) H().openForm({ title: "Add to packing list", fields: [{ k: "t", label: "Item", req: 1 }], onSave: (v) => {
        t.pack.push({ t: v.t });
      } });
    });
    act("pxTripExp", (id2) => {
      const t = P3().trips.find((x) => x.id === id2);
      if (t) H().openForm({ title: "Trip expense", fields: [{ k: "what", label: "What", req: 1, ph: "Hotel deposit" }, { k: "amt", label: "Amount ($)", type: "number", req: 1 }], onSave: (v) => {
        t.exp = t.exp || [];
        t.exp.push({ id: uid(), what: v.what, amt: num(v.amt), date: dstr(today()) });
      } });
    });
    act("pxSubEdit", (id2) => subEdit(id2));
    act("pxSubQuick", (n2) => subEdit(null, n2));
    act("pxCpSetup", () => cpSetup());
    act("pxCpItem", (id2) => {
      const p = P3();
      const x = p.cpItems.find((y) => y.id === id2) || { at: "A" };
      H().openForm({ title: id2 ? x.what : "Add a thing to keep track of", fields: [{ k: "what", label: "What", value: x.what, req: 1, ph: "Inhaler, school iPad, soccer cleats" }], onSave: (v) => {
        if (id2) x.what = v.what;
        else p.cpItems.push({ id: uid(), what: v.what, at: "A" });
      }, onDelete: id2 ? () => {
        p.cpItems = p.cpItems.filter((y) => y.id !== id2);
      } : null });
    });
    act("pxCpAt", (v) => {
      const [id2, at] = v.split("|");
      const x = P3().cpItems.find((y) => y.id === id2);
      if (x) {
        x.at = at;
        commit();
      }
    });
    act("pxCpPerm", (id2) => {
      const p = P3();
      const x = p.cpPerms.find((y) => y.id === id2) || { can: [] };
      H().openForm({ title: id2 ? x.who : "Who\u2019s allowed to do what", fields: [{ k: "who", label: "Name", value: x.who, req: 1 }, { k: "role", label: "Who they are", value: x.role, ph: "Stepmom, grandpa, nanny" }, { k: "can", label: "Allowed to", type: "multi", value: x.can || [], options: CP_CAN }, { k: "notes", label: "Notes", value: x.notes, ph: "Signed form is in Papers" }], onSave: (v) => {
        if (id2) Object.assign(x, v);
        else p.cpPerms.push({ id: uid(), ...v });
      }, onDelete: id2 ? () => {
        p.cpPerms = p.cpPerms.filter((y) => y.id !== id2);
      } : null });
    });
    act("pxCpExport", async () => {
      const html = cpRecordHTML(), name = "Parenting record " + dstr(today()) + ".html";
      if (NATIVE) {
        const w = await Filesystem.writeFile({ path: name, directory: Directory.Cache, data: html, encoding: Encoding.UTF8 });
        await Share.share({ title: name, files: [w.uri] }).catch(() => {
        });
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
        a.download = name;
        a.click();
      }
    });
    act("pxCpSwap", () => cpSwap());
    act("pxCpExp", (id2) => cpExp(id2));
    act("pxCpNote", () => H().openForm({ title: "Handoff note", fields: [{ k: "text", label: "Note", type: "textarea", req: 1, ph: "Gave Tylenol at 6pm. Science project due Friday." }], onSave: (v) => P3().cpNotes.push({ id: uid(), date: dstr(today()), text: v.text.slice(0, 2e3) }) }));
    act("pxCpSettle", () => {
      const p = P3();
      let owe = p.cpExp.reduce((s2, x) => {
        const sh = num(x.amt) * (num(x.split) || 50) / 100;
        return s2 + (x.paidBy === "A" ? sh : -sh);
      }, 0);
      const payer = owe > 0 ? "B" : "A";
      H().openForm({ title: "Record a payment", note: `${pname(payer)} paying ${pname(payer === "A" ? "B" : "A")}`, fields: [{ k: "amt", label: "Amount ($)", type: "number", value: Math.round(Math.abs(owe) * 100) / 100, req: 1 }], onSave: (v) => p.cpExp.push({ id: uid(), what: "Payment", amt: num(v.amt) * 2, date: dstr(today()), paidBy: payer, split: 50 }) });
    });
    addAheadSource(() => {
      const out = [], p = P3();
      if (canUse("pets")) for (const r of p.petRecs) {
        const n2 = r.next && parseD(r.next);
        if (n2 && daysTo(n2) <= 30) {
          const a = p.pets.find((x) => x.id === r.pet) || {};
          out.push({ key: `pet|${r.id}|${r.next}`, when: n2, title: `${a.name}: ${r.what} due ${when(n2)}`, why: a.vet ? "Vet: " + a.vet : "Pets", act: "tab", id: "pets", prio: daysTo(n2) <= 7 ? 1 : 2 });
        }
      }
      if (canUse("cars")) for (const c of p.cars) {
        for (const [l, d] of [["registration", c.reg], ["insurance renewal", c.ins], ["inspection", c.insp]]) {
          const x = parseD(d);
          if (x && daysTo(x) <= 30 && daysTo(x) >= -7) out.push({ key: `car|${c.id}|${l}|${d}`, when: x, title: `${c.name} ${l} ${when(x)}`, why: "Vehicles", act: "tab", id: "cars", prio: daysTo(x) <= 7 ? 1 : 2 });
        }
        for (const x of carDue(c)) if (x.due && x.last) out.push({ key: `svc|${c.id}|${x.s.what}|${x.last.date}`, when: x.byDate, title: `${c.name}: ${x.s.what} due`, why: "Vehicles", act: "tab", id: "cars", prio: 2 });
      }
      if (canUse("health")) for (const h of p.health) {
        for (const [l, d, m] of [["checkup", h.checkup, 12], ["dentist cleaning", h.dentist, 6]]) {
          const x = d && addMonths(parseD(d), m);
          if (x && daysTo(x) <= 21) out.push({ key: `hl|${h.who}|${l}|${d}`, when: x, title: `${memberName(h.who)}\u2019s ${l} is due`, why: "Book an appointment", act: "tab", id: "health", prio: 2 });
        }
      }
      if (canUse("health")) for (const h of p.health) {
        const nm = memberName(h.who);
        for (const x of h.medsList || []) {
          const r = parseD(x.refill);
          if (r && daysTo(r) <= 3) out.push({ key: `med|${x.id}|${x.refill}`, when: r, title: `Refill ${nm ? nm + "\u2019s " : ""}${x.name} ${when(r)}`, why: x.pharmacy || "Call it in before it runs out", act: "tab", id: "health", prio: 1 });
        }
        for (const x of h.vax || []) {
          const d = parseD(x.due);
          if (!x.done && d && daysTo(d) <= 30) out.push({ key: `vax|${x.id}|${x.due}`, when: d, title: `${nm ? nm + ": " : ""}${x.name} due ${when(d)}`, why: "Book it with the doctor", act: "tab", id: "health", prio: 2 });
        }
        for (const x of h.auths || []) {
          const u2 = parseD(x.until);
          if (u2 && daysTo(u2) <= 30 && daysTo(u2) >= -7) out.push({ key: `auth|${x.id}|${x.until}`, when: u2, title: `${x.what} approval ${daysTo(u2) < 0 ? "has run out" : "runs out " + when(u2)}`, why: "Ask for a renewal now \u2014 they can take weeks", act: "tab", id: "health", prio: 1 });
        }
      }
      if (canUse("trips")) for (const t of p.trips) {
        const s2 = parseD(t.start);
        if (s2 && daysTo(s2) >= 0 && daysTo(s2) <= 10) {
          const left2 = (t.pack || []).filter((x) => !x.done).length;
          if (left2) out.push({ key: `trip|${t.id}|${daysTo(s2) <= 3 ? "soon" : "week"}`, when: s2, title: `${t.name} ${when(s2)}`, why: `${left2} things left to pack`, act: "tab", id: "trips", prio: 1 });
        }
      }
      if (canUse("subs")) for (const s2 of p.subs) {
        if (s2.cancelled) continue;
        const d = nextRenew(s2);
        if (d && daysTo(d) <= (s2.cycle === "yearly" ? 14 : 3)) out.push({ key: `sub|${s2.id}|${dstr(d)}`, when: d, title: `${s2.name} renews ${when(d)} \xB7 ${money(s2.amt)}`, why: s2.review ? "You flagged this to review or cancel" : "Still using it?", act: "tab", id: "subs", prio: s2.review ? 1 : 3 });
      }
      if (canUse("coparent")) {
        const nx = nextHandoff();
        if (nx && daysTo(nx.d) <= 1) out.push({ key: `cp|${dstr(nx.d)}`, when: nx.d, title: `Handoff to ${pname(nx.to)} ${when(nx.d)}`, why: "Pack their things and add a handoff note", act: "tab", id: "coparent", prio: 1 });
      }
      return out;
    });
  }

  // src/plus/addon.js
  function locked5(k) {
    const p = PACKS.find((x) => x.k === k);
    const buy2 = p.y ? `<button class="btn pri" data-act="pxBuy" data-id="${p.y.id}">Unlock \xB7 ${esc(p.y.price)}/yr</button>` : `<button class="btn pri" data-act="pxBuy" data-id="${p.id}">Unlock \xB7 ${esc(p.price)}</button>`;
    return `<section class="card pxlocked"><h2>${esc(p.name)}</h2><p class="sub" style="margin:6px 0 12px">${esc(p.blurb)}</p><p>Your free trial has ended. Everything you added is safe and comes back when you unlock it.</p><div class="row" style="margin-top:12px">${buy2}<button class="btn" data-act="pxPlans">All plans</button></div></section>`;
  }
  var trialNote5 = (k) => !hasPack(k) && trialInfo().active ? `<p class="note">Included free during your trial (${trialInfo().left} days left). <button class="btn link sm" data-act="pxBuy" data-id="${PACKS.find((x) => x.k === k).id}">Keep it forever</button></p>` : "";
  var nowTime = () => {
    const d = /* @__PURE__ */ new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  };
  var ago2 = (date, time) => {
    const [y, m, d] = date.split("-").map(Number);
    const [h, mi] = String(time || "12:00").split(":").map(Number);
    const mins2 = Math.round((Date.now() - new Date(y, m - 1, d, h || 0, mi || 0)) / 6e4);
    if (mins2 < 1) return "just now";
    if (mins2 < 60) return mins2 + " min ago";
    const hr = Math.floor(mins2 / 60);
    if (hr < 24) return hr + " hr" + (mins2 % 60 ? " " + mins2 % 60 + " min" : "") + " ago";
    const dd = Math.floor(hr / 24);
    return dd + " day" + (dd > 1 ? "s" : "") + " ago";
  };
  var csvq = (s2) => '"' + String(s2 ?? "").replace(/"/g, '""') + '"';

  // src/plus/supplies.js
  var K2 = "supplies";
  var P4 = () => {
    const p = PX();
    p.supplies = Array.isArray(p.supplies) ? p.supplies : [];
    return p;
  };
  var days2 = (d) => Math.round((d - today()) / 864e5);
  function left(x) {
    const c = num(x.count), per = num(x.perDay), at = parseD(x.countedOn);
    if (!per || !at) return c;
    return Math.max(0, c - per * Math.max(0, days2(today()) - days2(at)));
  }
  function status(x) {
    const l = left(x), per = num(x.perDay), low = num(x.low);
    const runsOut = per ? addDays(today(), Math.floor(l / per)) : null;
    const reorderBy = runsOut && num(x.lead) ? addDays(runsOut, -num(x.lead)) : runsOut;
    const every = num(x.every), next = every && parseD(x.ordered) ? addDays(parseD(x.ordered), every) : null;
    const due = low && l <= low || reorderBy && days2(reorderBy) <= 0 || next && days2(next) <= 0;
    return { l, runsOut, reorderBy, next, due };
  }
  var PRESETS2 = [["Diapers", "Baby"], ["Wipes", "Baby"], ["Formula", "Baby"], ["Pull-ups", "Baby"], ["Test strips", "Medical"], ["Pump supplies", "Medical"], ["Feeding tube supplies", "Medical"], ["Contact lenses", "Medical"], ["Pet food", "Pets"], ["Toilet paper", "Household"], ["Paper towels", "Household"], ["Laundry detergent", "Household"], ["Dishwasher pods", "Household"], ["HVAC filters", "Household"]];
  function vSupplies() {
    if (!canUse(K2)) return locked5(K2);
    const p = P4();
    const rows = p.supplies.map((x) => ({ x, s: status(x) })).sort((a, b) => b.s.due - a.s.due || a.x.name.localeCompare(b.x.name));
    return `${trialNote5(K2)}<section class="sec"><div class="sh"><h2>Supplies</h2><button class="btn sm pri" data-act="pxSup">+ Supply</button></div>
    ${rows.length ? `<div class="list">${rows.map(({ x, s: s2 }) => `<div class="item"><button class="grow pxlink" data-act="pxSup" data-id="${x.id}"><b>${esc(x.name)}</b>${s2.due ? ' <span class="tag due">reorder</span>' : ""}<span class="sub" style="display:block">${[num(x.count) || num(x.perDay) ? `about ${Math.round(s2.l)} ${esc(x.unit || "left")}` : "", s2.runsOut ? "runs out " + (days2(s2.runsOut) <= 0 ? "now" : fmtD(s2.runsOut)) : "", s2.next ? days2(s2.next) <= 0 ? "time to reorder" : "reorder " + fmtD(s2.next) : "", x.forWho ? esc(memberName(x.forWho)) : "", x.where ? esc(x.where) : ""].filter(Boolean).join(" \xB7 ")}</span></button>
      <button class="btn sm" data-act="pxSupCount" data-id="${x.id}">Count</button><button class="btn sm ${s2.due ? "pri" : ""}" data-act="pxSupOrdered" data-id="${x.id}">Ordered</button></div>`).join("")}</div>` : '<p class="empty">Diapers, formula, test strips, therapy and medical supplies, pet food, filters \u2014 get a heads-up before you run out.</p>'}
    <h3 class="pxgh">Quick add</h3><div class="row pxchips">${PRESETS2.filter(([n2]) => !p.supplies.some((x) => x.name === n2)).map(([n2]) => `<button class="btn sm" data-act="pxSupQuick" data-id="${esc(n2)}">+ ${esc(n2)}</button>`).join("")}</div></section>`;
  }
  function supEdit(id2, preset) {
    const p = P4();
    const x = p.supplies.find((s2) => s2.id === id2) || { name: preset || "", countedOn: dstr(today()), lead: 5 };
    H().openForm({
      title: id2 ? x.name : "Add a supply",
      note: "Fill in what you know. \u201CUsed each day\u201D lets us work out when you\u2019ll run out; \u201Creorder every\u201D works for subscriptions and standing orders.",
      fields: [
        { k: "name", label: "What", value: x.name, req: 1 },
        { k: "forWho", label: "For", type: "select", value: x.forWho || "", options: [["", "Everyone"], ...PX().members.map((m) => [m.id, m.name])] },
        { k: "count", label: "How many you have now", type: "number", value: x.count },
        { k: "unit", label: "Counted in", value: x.unit, ph: "diapers, boxes, cans" },
        { k: "perDay", label: "Used each day (about)", type: "number", value: x.perDay },
        { k: "low", label: "Remind me when it\u2019s down to", type: "number", value: x.low },
        { k: "lead", label: "Days it takes to arrive", type: "number", value: x.lead },
        { k: "every", label: "Or: reorder every how many days", type: "number", value: x.every },
        { k: "ordered", label: "Last ordered", type: "date", value: x.ordered },
        { k: "where", label: "Where you order it", value: x.where, ph: "Amazon subscribe & save, medical supply company" },
        { k: "notes", label: "Notes", value: x.notes, ph: "Size 4, item number, who to call" }
      ],
      onSave: (v) => {
        const o = { ...v, countedOn: v.count !== x.count ? dstr(today()) : x.countedOn || dstr(today()) };
        if (id2) Object.assign(x, o);
        else p.supplies.push({ id: uid(), ...o });
      },
      onDelete: id2 ? () => {
        p.supplies = p.supplies.filter((s2) => s2.id !== id2);
      } : null
    });
  }
  function registerSupplies() {
    const H0 = H();
    H0.ICONSET.cart = H0.ICONSET.cart || "M3 4h2l2 11h11l2-8H6M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM17 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z";
    if (!H0.MODX.some((m) => m.k === K2)) H0.MODX.push({ k: K2, name: "Supplies", icon: "cart", view: vSupplies, title: "Supplies", on: false });
    act("pxSup", (id2) => supEdit(id2));
    act("pxSupQuick", (n2) => supEdit(null, n2));
    act("pxSupCount", (id2) => {
      const x = P4().supplies.find((s2) => s2.id === id2);
      if (x) H().openForm({ title: "How many " + x.name + " now?", fields: [{ k: "count", label: "Count", type: "number", value: Math.round(left(x)), req: 1 }], onSave: (v) => {
        x.count = num(v.count);
        x.countedOn = dstr(today());
      } });
    });
    act("pxSupOrdered", (id2) => {
      const x = P4().supplies.find((s2) => s2.id === id2);
      if (!x) return;
      H().openForm({ title: "Ordered " + x.name, fields: [{ k: "add", label: "How many are coming (added to your count)", type: "number", value: "" }], onSave: (v) => {
        x.ordered = dstr(today());
        if (num(v.add)) {
          x.count = Math.round(left(x)) + num(v.add);
          x.countedOn = dstr(today());
        }
        toast("Got it");
      } });
    });
    addAheadSource(() => canUse(K2) ? P4().supplies.map((x) => ({ x, s: status(x) })).filter(({ s: s2 }) => s2.due).map(({ x, s: s2 }) => ({ key: "sup|" + x.id + "|" + (x.ordered || "") + "|" + (x.countedOn || ""), when: s2.runsOut || today(), title: `Reorder ${x.name}`, why: s2.runsOut ? `About ${Math.round(s2.l)} left \u2014 runs out ${days2(s2.runsOut) <= 0 ? "now" : fmtD(s2.runsOut)}` : x.where || "Time for the next order", act: "tab", id: K2, prio: 1 })) : []);
  }

  // src/plus/connect.js
  var LAYERS = [["meals", "Dinners from your meal plan"], ["tracklog", "Trackers you\u2019ve added to the calendar"], ["count", "Countdowns"], ["coparent", "Custody handoffs"], ["health", "Refills, vaccines and approvals"], ["school", "School deadlines and IEP reviews"], ["student", "Assignments and tests"], ["teacher", "Teacher to-dos"], ["teen", "Scholarships"], ["papers", "Expiring papers"], ["cars", "Car registration, insurance and service"], ["upkeep", "Home maintenance and warranties"], ["subs", "Subscription renewals"], ["rentals", "Rent due and leases"], ["supplies", "Supplies to reorder"], ["pets", "Pet shots and checkups"], ["track", "Call follow-ups"]];
  var on = (k) => {
    const L2 = PX().calLayers || {};
    return L2[k] !== false && (canUse(k === "tracklog" ? "track" : k) || k === "count");
  };
  var it = (layer, key, title, sub, act2, aid) => ({ k: "px", hk: "px:" + layer + ":" + key, title, short: title, sub, act: act2, aid });
  function itemsFor(d) {
    const p = PX(), ds2 = dstr(d), out = [], same = (s2) => s2 && s2 === ds2;
    try {
      if (on("tracklog") && d <= today()) for (const x of dayLines(ds2)) {
        const o = it("tracklog", x.t.id + ds2, x.line, "From " + x.t.name, "pxTrGo", x.t.id);
        o.short = x.line.split(" \xB7 ")[0].replace(/^(\S+) Lifting: (\S+).*/, "$1 $2");
        out.push(o);
      }
      if (on("count")) {
        for (const c of p.counts || []) if (same(c.date)) out.push(it("count", c.id, `${c.em || "\u23F3"} ${c.title}`, "Countdown day!", "tab", "count"));
      }
      if (on("coparent") && p.cp && p.cp.pattern) {
        const a = custodyOn(d), b = custodyOn(addDays(d, -1));
        if (a && b && a !== b) out.push(it("coparent", ds2, `Kids to ${a === "A" ? p.cp.a || "Parent A" : p.cp.b || "Parent B"}`, "Custody handoff", "tab", "coparent"));
      }
      if (on("health")) for (const h of p.health || []) {
        const nm = memberName(h.who) ? memberName(h.who) + ": " : "";
        for (const x of h.medsList || []) if (same(x.refill)) out.push(it("health", "m" + x.id, `${nm}refill ${x.name}`, x.pharmacy || "Medicine refill", "tab", "health"));
        for (const x of h.vax || []) if (!x.done && same(x.due)) out.push(it("health", "v" + x.id, `${nm}${x.name} due`, "Vaccine", "tab", "health"));
        for (const x of h.auths || []) if (same(x.until)) out.push(it("health", "a" + x.id, `${x.what} approval ends`, x.insurer || "Insurance approval", "tab", "health"));
      }
      if (on("school")) {
        for (const x of p.sdl || []) if (!x.cal && !x.done && same(x.date)) out.push(it("school", x.id, `${memberName(x.kid) ? memberName(x.kid) + ": " : ""}${x.title}`, x.kind, "tab", "school"));
        for (const k in p.sk || {}) {
          const i = (p.sk[k] || {}).iep;
          if (i && same(i.review)) out.push(it("school", "iep" + k, `${memberName(k)}\u2019s ${i.type || "IEP"} review`, "Annual review", "tab", "school"));
        }
        for (const c of p.colleges || []) {
          if (same(c.deadline)) out.push(it("school", "c" + c.id, `${c.name} application due`, memberName(c.kid), "tab", "school"));
          if (same(c.aid)) out.push(it("school", "ca" + c.id, `${c.name} aid forms due`, memberName(c.kid), "tab", "school"));
        }
      }
      if (on("student") && p.st) {
        for (const x of p.st.tasks || []) if (!x.done && same(x.due)) out.push(it("student", x.id, `Due: ${x.title}`, ((p.st.classes || []).find((c) => c.id === x.cls) || {}).name || "Assignment", "tab", "student"));
      }
      if (on("teacher") && p.tc) {
        for (const x of p.tc.todo || []) if (!x.done && same(x.due)) out.push(it("teacher", x.id, x.title, x.kind, "tab", "teacher"));
      }
      if (on("teen")) {
        for (const x of p.schol || []) if (same(x.due) && !/Submitted|Won|Not/.test(x.status)) out.push(it("teen", x.id, `${x.name} scholarship due`, memberName(x.kid), "tab", "teen"));
      }
      if (on("papers")) {
        for (const x of p.docs || []) if (same(x.expires)) out.push(it("papers", x.id, `${x.name} expires`, memberName(x.who) || x.who || "Family", "tab", "papers"));
      }
      if (on("cars")) for (const c of p.cars || []) {
        for (const [l, v] of [["registration due", c.reg], ["insurance renews", c.ins], ["inspection due", c.insp]]) if (same(v)) out.push(it("cars", c.id + l, `${c.name} ${l}`, "Vehicles", "tab", "cars"));
        for (const x of carDue(c)) if (x.byDate && dstr(x.byDate) === ds2) out.push(it("cars", c.id + x.s.what, `${c.name}: ${x.s.what}`, "Service due", "tab", "cars"));
      }
      if (on("upkeep")) {
        for (const t of p.upkeep || []) if (t.last && dstr(nextDue2(t)) === ds2) out.push(it("upkeep", t.id, t.title, "Home maintenance", "tab", "upkeep"));
        for (const x of p.items || []) if (same(x.warranty)) out.push(it("upkeep", "w" + x.id, `${x.name} warranty ends`, "House Book", "tab", "upkeep"));
      }
      if (on("subs")) for (const x of p.subs || []) {
        if (x.cancelled || x.tobills) continue;
        let r = parseD(x.next);
        if (!r) continue;
        let n2 = 0;
        while (r < d && n2++ < 400) r = x.cycle === "yearly" ? new Date(r.getFullYear() + 1, r.getMonth(), r.getDate()) : x.cycle === "weekly" ? addDays(r, 7) : new Date(r.getFullYear(), r.getMonth() + 1, Math.min(parseD(x.next).getDate(), new Date(r.getFullYear(), r.getMonth() + 2, 0).getDate()));
        if (dstr(r) === ds2) out.push(it("subs", x.id, `${x.name} renews \xB7 ${money(x.amt)}`, "Subscription", "tab", "subs"));
      }
      if (on("rentals")) for (const r of p.props || []) for (const t of r.tenants || []) {
        const mo = ds2.slice(0, 7);
        const dim = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
        if (d.getDate() === Math.min(+t.day || 1, dim)) {
          const st2 = rentState(r, t, mo);
          out.push(it("rentals", t.id + mo, `Rent: ${t.name}${st2.s === "paid" ? " \u2713" : ""}`, `${money(t.rent)} \xB7 ${r.name}`, "tab", "rentals"));
        }
        if (same(t.leaseEnd)) out.push(it("rentals", "l" + t.id, `${t.name} lease ends`, r.name, "tab", "rentals"));
      }
      if (on("supplies") && d >= today()) for (const x of p.supplies || []) {
        const s2 = status(x);
        const when4 = s2.reorderBy && s2.reorderBy > today() ? s2.reorderBy : s2.next;
        if (when4 && dstr(when4) === ds2) out.push(it("supplies", x.id, `Reorder ${x.name}`, "Supplies", "tab", "supplies"));
      }
      if (on("pets")) {
        for (const x of p.petRecs || []) if (same(x.next)) out.push(it("pets", x.id, `${((p.pets || []).find((a) => a.id === x.pet) || {}).name || "Pet"}: ${x.what}`, "Pets", "tab", "pets"));
      }
      if (on("track")) {
        for (const e of p.tlog || []) if (e.f && e.f.fu && !e.f.ok && same(e.f.fu)) out.push(it("track", e.id, `Follow up: ${e.f.co || "call"}`, e.f.ref ? "Ref " + e.f.ref : "Calls and claims", "tab", "track"));
      }
    } catch (e) {
      console.error(e);
    }
    return out;
  }
  function layersSheet() {
    const L2 = PX().calLayers || {};
    sheet(`<h2>On your calendar</h2><p class="sub" style="margin:4px 0 12px">Choose what shows on your calendar. Anything you turn off still shows in its app and in Coming up. Each bill and each tracker also has its own \u201Cshow on calendar\u201D choice.</p><div class="list">${LAYERS.filter(([k]) => canUse(k === "tracklog" ? "track" : k) || k === "count" || k === "meals").map(([k, l]) => `<label class="item"><span class="grow">${esc(l)}</span><input type="checkbox" ${L2[k] === false ? "" : "checked"} data-pxlayer="${k}"></label>`).join("")}</div>`, "On your calendar");
    document.querySelectorAll("[data-pxlayer]").forEach((el2) => el2.onchange = () => {
      const p = PX();
      p.calLayers = p.calLayers || {};
      p.calLayers[el2.dataset.pxlayer] = el2.checked;
      commit();
    });
  }
  function mealsCard() {
    const p = PX(), out = [];
    const al = (p.health || []).filter((h) => h.allergies && !/^(none|no|n\/a)$/i.test(h.allergies.trim())).map((h) => `<b>${esc(memberName(h.who) || "")}</b>: ${esc(h.allergies)}`);
    if (al.length) out.push(`<p>\u26A0\uFE0F Allergies: ${al.join(" \xB7 ")}</p>`);
    const end = addDays(today(), 7);
    const help = (p.helpers || []).flatMap((h) => h.slots.filter((x) => x.by && parseD(x.date) >= today() && parseD(x.date) <= end).map((x) => ({ x, h })));
    if (help.length) out.push(`<p>\u{1F932} Friends are bringing: ${help.map(({ x }) => `${fmtD(parseD(x.date))} \u2014 ${esc(x.by)}${x.note ? " (" + esc(x.note) + ")" : ""}`).join(" \xB7 ")}</p>`);
    const away = (p.trips || []).filter((t) => parseD(t.start) && parseD(t.start) <= addDays(today(), 14) && (parseD(t.end) || parseD(t.start)) >= today());
    if (away.length) out.push(`<p>\u2708\uFE0F Away ${away.map((t) => `${fmtD(parseD(t.start))}${t.end ? "\u2013" + fmtD(parseD(t.end)) : ""} (${esc(t.name)})`).join(", ")} \u2014 no dinners to plan those days.</p>`);
    return out.length ? `<div class="card pxwid pxconn">${out.join("")}</div>` : "";
  }
  function syncHelperMeals() {
    const p = PX(), s2 = S2();
    s2.plan = s2.plan || {};
    let ch = false;
    for (const h of p.helpers || []) for (const x of h.slots) {
      if (!x.by || !/Dinner|Lunch/.test(x.what)) continue;
      const L2 = s2.plan[x.date] = s2.plan[x.date] || [];
      const id2 = "help_" + x.id;
      if (!L2.some((m) => m.id === id2)) {
        L2.push({ id: id2, kind: "out", name: `${x.what} from ${x.by}${x.note ? ": " + x.note : ""}` });
        ch = true;
      }
    }
    return ch;
  }
  function fitCard() {
    if (!canUse("track")) return "";
    const p = PX();
    const T2 = p.trackers || [];
    const lifts = T2.find((t) => t.tpl === "lifts"), body = T2.find((t) => t.tpl === "body");
    if (!lifts && !body) return "";
    const L2 = (id2) => (p.tlog || []).filter((e) => e.tr === id2);
    const td = dstr(today()), wk2 = dstr(addDays(today(), -6));
    const out = [];
    if (lifts) {
      const all = L2(lifts.id), sets = all.filter((e) => e.kind === "Set" && e.date === td), week = all.filter((e) => e.date >= wk2);
      const best = {};
      for (const e of all.filter((e2) => e2.kind === "Set" && num(e2.f.wt))) if (!best[e.f.ex] || num(e.f.wt) > num(best[e.f.ex].f.wt)) best[e.f.ex] = e;
      const prs = Object.values(best).filter((e) => e.date >= wk2);
      out.push(`<p>\u{1F3CB}\uFE0F ${sets.length ? `<b>${sets.length} set${sets.length > 1 ? "s" : ""} today</b> \xB7 ` : ""}${new Set(week.map((e) => e.date)).size} workout days this week${prs.length ? ` \xB7 new personal records: ${prs.map((e) => `${esc(e.f.ex)} ${esc(e.f.wt)} lb`).join(", ")} \u{1F389}` : ""}</p><div class="row pxchips"><button class="btn sm" data-act="pxTrAdd" data-id="${lifts.id}|Set">+ Set</button><button class="btn sm" data-act="pxTrAdd" data-id="${lifts.id}|Cardio">+ Cardio</button></div>`);
    }
    if (body) {
      const w = L2(body.id).filter((e) => e.kind === "Weigh-in").sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
      out.push(`<p>\u{1F4CF} ${w.length ? `Last weigh-in <b>${esc(w[0].f.val)} lb</b> \xB7 ${fmtD(parseD(w[0].date))}${w.length > 1 ? ` \xB7 ${num(w[0].f.val) - num(w[w.length - 1].f.val) > 0 ? "+" : ""}${(num(w[0].f.val) - num(w[w.length - 1].f.val)).toFixed(1)} lb since you started` : ""}` : "No weigh-ins yet"}</p><div class="row pxchips"><button class="btn sm" data-act="pxTrAdd" data-id="${body.id}|Weigh-in">+ Weigh-in</button></div>`);
    }
    return `<div class="card pxwid pxconn"><div class="sh"><b>From your trackers</b><button class="btn link sm" data-act="tab" data-id="track">Trackers \u203A</button></div>${out.join("")}</div>`;
  }
  function syncWorkouts() {
    const p = PX(), s2 = S2();
    s2.workouts = s2.workouts || [];
    const lifts = (p.trackers || []).filter((t) => t.tpl === "lifts").map((t) => t.id);
    if (!lifts.length && !s2.workouts.some((w) => w.src === "trk")) return false;
    const byDay = {};
    for (const e of (p.tlog || []).filter((e2) => lifts.includes(e2.tr))) {
      const d = byDay[e.date] = byDay[e.date] || { sets: 0, ex: /* @__PURE__ */ new Set(), cardio: 0, cx: /* @__PURE__ */ new Set() };
      if (e.kind === "Set") {
        d.sets += Math.max(1, num(e.f.sets) || 1);
        if (e.f.ex) d.ex.add(e.f.ex);
      } else {
        d.cardio += num(e.f.mins);
        if (e.f.ex) d.cx.add(e.f.ex);
      }
    }
    const want = [];
    for (const [date, d] of Object.entries(byDay)) {
      if (d.sets) want.push({ id: "trk_s_" + date, src: "trk", date, type: "Lifting: " + [...d.ex].slice(0, 3).join(", "), min: d.sets * 3, what: "" });
      if (d.cardio) want.push({ id: "trk_c_" + date, src: "trk", date, type: [...d.cx].join(", ") || "Cardio", min: d.cardio, what: "" });
    }
    const before = JSON.stringify(s2.workouts.filter((w) => w.src === "trk"));
    s2.workouts = [...s2.workouts.filter((w) => w.src !== "trk"), ...want];
    return before !== JSON.stringify(want);
  }
  function registerConnect() {
    window.__plusItems = (d) => itemsFor(d);
    act("pxLayers", () => layersSheet());
  }

  // src/plus/trackers.js
  var K3 = "track";
  var P5 = () => {
    const p = PX();
    p.trackers = Array.isArray(p.trackers) ? p.trackers : [];
    p.tlog = Array.isArray(p.tlog) ? p.tlog : [];
    return p;
  };
  var SUBJECTS = ["Math", "Reading", "Writing", "Science", "History", "Art", "Music", "PE", "Language", "Life skills", "Other"];
  var f2 = (k, label, type, extra2) => ({ k, label, type: type || "text", ...extra2 });
  var TPL = {
    baby: { name: "Baby log", em: "\u{1F37C}", blurb: "Feeds, diapers and sleep \u2014 and how long since the last one.", kinds: [
      { k: "Feed", fields: [f2("how", "How", "select", { options: ["Left", "Right", "Both sides", "Bottle", "Solids"] }), f2("amt", "Ounces or minutes", "number")] },
      { k: "Diaper", fields: [f2("what", "What", "select", { options: ["Wet", "Dirty", "Both"] })] },
      { k: "Sleep", fields: [f2("mins", "How long (minutes)", "number")] },
      { k: "Note", fields: [] }
    ] },
    sick: { name: "Sick log", em: "\u{1F912}", blurb: "Temperatures, medicine given and symptoms, with times \u2014 for 2am and for the doctor.", note: "This only records what was given. Follow the label or your doctor for how much and how often.", kinds: [
      { k: "Temperature", fields: [f2("temp", "Temperature (\xB0F)", "number")] },
      { k: "Medicine", fields: [f2("med", "Medicine and amount given", "text", { req: 1 })] },
      { k: "Symptom", fields: [f2("sym", "What you noticed", "text", { req: 1 })] },
      { k: "Ate or drank", fields: [f2("food", "What", "text")] }
    ] },
    days: { name: "Good and bad days", em: "\u{1F4C8}", blurb: "A daily check-in with symptoms \u2014 a clear picture for the next appointment.", kinds: [
      { k: "Today", fields: [f2("rate", "How was today?", "select", { options: ["5 \u2013 Great", "4 \u2013 Good", "3 \u2013 Okay", "2 \u2013 Hard", "1 \u2013 Very hard"] }), f2("sym", "Symptoms or notes", "text")] },
      { k: "Flare", fields: [f2("sym", "What happened", "text", { req: 1 })] },
      { k: "Medicine change", fields: [f2("med", "What changed", "text", { req: 1 })] }
    ] },
    therapy: { name: "Therapy and behavior", em: "\u{1F9E9}", blurb: "Sessions, goals worked on, what happened and what helped, and the wins.", kinds: [
      { k: "Session", fields: [f2("type", "Kind of therapy", "list", { options: ["Speech", "Occupational", "Physical", "ABA", "Counseling", "Feeding"] }), f2("mins", "Minutes", "number"), f2("goal", "Goals worked on", "text")] },
      { k: "Behavior", fields: [f2("what", "What happened", "text", { req: 1 }), f2("before", "What came before it", "text"), f2("helped", "What helped", "text")] },
      { k: "Win", fields: [f2("what", "What went well", "text", { req: 1 })] }
    ] },
    driving: { name: "Driving hours", em: "\u{1F697}", blurb: "Supervised practice hours for a learner\u2019s permit, day and night.", goal: 50, goal2: 10, kinds: [
      { k: "Drive", fields: [f2("mins", "Minutes", "number", { req: 1 }), f2("when", "Day or night", "select", { options: ["Day", "Night"] }), f2("with", "Supervising adult", "text"), f2("cond", "Conditions", "list", { options: ["Highway", "Rain", "City", "Parking", "Snow"] })] }
    ] },
    homeschool: { name: "Homeschool hours", em: "\u{1F4DA}", blurb: "Lessons by subject, school days and field trips \u2014 the records many states ask for.", goal: 180, kinds: [
      { k: "Lesson", fields: [f2("subj", "Subject", "select", { options: SUBJECTS }), f2("mins", "Minutes", "number", { req: 1 }), f2("what", "What you did", "text"), f2("ph", "Work samples for the portfolio", "photos")] },
      { k: "Field trip", fields: [f2("what", "Where", "text", { req: 1 }), f2("mins", "Minutes", "number"), f2("ph", "Photos", "photos")] }
    ] },
    visits: { name: "Visits", em: "\u{1F91D}", blurb: "Family visits and calls \u2014 who, how long and how it went.", kinds: [
      { k: "Visit", fields: [f2("with", "With", "text", { req: 1 }), f2("mins", "Minutes", "number"), f2("how", "How it went", "text")] },
      { k: "Call", fields: [f2("with", "With", "text", { req: 1 }), f2("mins", "Minutes", "number")] }
    ] },
    calls: { name: "Calls and claims", em: "\u{1F4DE}", blurb: "Who you talked to, reference numbers and what they promised \u2014 for insurance, billing, benefits and repairs.", kinds: [
      { k: "Call", fields: [f2("co", "Company or office", "text", { req: 1 }), f2("who", "Who you talked to", "text"), f2("ref", "Reference or claim number", "text"), f2("said", "What they said or promised", "text"), f2("fu", "Follow up by", "date"), f2("ok", "Taken care of", "check")] }
    ] },
    blood: { name: "Blood sugar", em: "\u{1FA78}", blurb: "Readings, insulin given and meals.", kinds: [
      { k: "Reading", fields: [f2("val", "Reading (mg/dL)", "number", { req: 1 }), f2("when", "When", "select", { options: ["Before meal", "After meal", "Bedtime", "Overnight", "Other"] })] },
      { k: "Insulin", fields: [f2("amt", "Units given", "number")] },
      { k: "Meal", fields: [f2("carbs", "Carbs (g)", "number"), f2("food", "What", "text")] }
    ] },
    lifts: { name: "Lifts and personal records", em: "\u{1F3CB}\uFE0F", blurb: "Sets, reps and weight for every exercise \u2014 with your personal records found for you.", kinds: [
      { k: "Set", fields: [f2("ex", "Exercise", "list", { req: 1, options: ["Squat", "Bench press", "Deadlift", "Overhead press", "Barbell row", "Pull-up", "Lunge", "Hip thrust", "Leg press", "Curl"] }), f2("wt", "Weight (lb)", "number"), f2("reps", "Reps", "number"), f2("sets", "Sets", "number")] },
      { k: "Cardio", fields: [f2("ex", "What", "list", { options: ["Run", "Bike", "Row", "Stairs", "Swim", "Walk"] }), f2("mins", "Minutes", "number"), f2("dist", "Distance (mi)", "number")] }
    ] },
    body: { name: "Body and progress", em: "\u{1F4CF}", blurb: "Weight and measurements over time, with progress you can see.", kinds: [
      { k: "Weigh-in", fields: [f2("val", "Weight (lb)", "number", { req: 1 })] },
      { k: "Measurements", fields: [f2("waist", "Waist (in)", "number"), f2("hips", "Hips (in)", "number"), f2("chest", "Chest (in)", "number"), f2("arm", "Arm (in)", "number"), f2("thigh", "Thigh (in)", "number"), f2("ph", "Progress photos", "photos")] }
    ] },
    biz: { name: "Business mileage and expenses", em: "\u{1F4BC}", blurb: "Miles driven and receipts for a home business or side job, kept apart from family money.", kinds: [
      { k: "Trip", fields: [f2("miles", "Miles", "number", { req: 1 }), f2("why", "Business purpose", "text", { req: 1 }), f2("route", "From \u2013 to", "text")] },
      { k: "Expense", fields: [f2("amt", "Amount ($)", "number", { req: 1 }), f2("cat", "Category", "select", { options: ["Supplies", "Equipment", "Feed and livestock", "Advertising", "Phone and internet", "Fees", "Meals", "Other"] }), f2("what", "What", "text"), f2("ph", "Receipt", "photos")] },
      { k: "Income", fields: [f2("amt", "Amount ($)", "number", { req: 1 }), f2("from", "From", "text")] }
    ] },
    contrib: { name: "Household contributions", em: "\u{1F91D}", blurb: "Who put in what toward rent, groceries and bills \u2014 for homes shared by several generations or roommates.", kinds: [
      { k: "Paid in", fields: [f2("who", "Who", "select", { options: () => PX().members.map((m) => m.name).concat("Someone else") }), f2("amt", "Amount ($)", "number", { req: 1 }), f2("for", "Toward", "select", { options: ["Rent or mortgage", "Groceries", "Utilities", "Other bills", "Other"] })] }
    ] },
    seizure: { name: "Seizure log", em: "\u26A1", blurb: "Time, how long, what it looked like and what came before.", kinds: [
      { k: "Seizure", fields: [f2("secs", "How long (seconds)", "number"), f2("look", "What it looked like", "text"), f2("before", "What came before", "text"), f2("after", "After", "text")] },
      { k: "Medicine", fields: [f2("med", "Medicine given", "text", { req: 1 })] }
    ] }
  };
  var TPL_ORDER = ["baby", "sick", "days", "therapy", "driving", "homeschool", "visits", "calls", "lifts", "body", "blood", "seizure", "biz", "contrib"].filter((k) => LAUNCH.trackers.includes(k));
  var kindsOf = (t) => t.tpl === "custom" ? (t.btns || ["Entry"]).map((k) => ({ k, fields: [...t.mlabel ? [f2("val", t.mlabel + (t.unit ? ` (${t.unit})` : ""), "number")] : [], ...t.tlabel ? [f2("txt", t.tlabel, "text")] : []] })) : (TPL[t.tpl] || { kinds: [] }).kinds;
  var tplOf = (t) => TPL[t.tpl] || { name: t.name, em: t.em || "\u270F\uFE0F", blurb: "" };
  var logOf = (id2) => P5().tlog.filter((e) => e.tr === id2).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  var mins = (es) => es.reduce((s2, e) => s2 + num(e.f.mins), 0);
  var hrs = (m) => (Math.round(m / 6) / 10).toLocaleString() + " hr";
  var describe = (t, e) => kindsOf(t).find((k) => k.k === e.kind)?.fields.map((x) => {
    const v = e.f[x.k];
    if (v === "" || v == null || v === false || Array.isArray(v) && !v.length) return "";
    if (Array.isArray(v)) return "\u{1F4F7} " + v.length;
    if (x.type === "check") return x.label;
    if (x.k === "mins") return v + " min";
    if (x.k === "secs") return v + " sec";
    if (x.k === "temp") return v + "\xB0";
    if (x.k === "fu") return "follow up " + fmtD(parseD(v));
    return x.type === "number" && /\((.+)\)/.test(x.label) ? v + " " + x.label.match(/\((.+)\)/)[1] : v;
  }).filter(Boolean).join(" \xB7 ") || "";
  var yearStart = () => {
    const t = today();
    return new Date(t.getMonth() >= 6 ? t.getFullYear() : t.getFullYear() - 1, 6, 1);
  };
  function summary(t) {
    const L2 = logOf(t.id), td = dstr(today()), last = (k) => L2.find((e) => e.kind === k);
    const lastLine = (ks) => ks.map((k) => {
      const e = last(k);
      return e ? `<span><b>${esc(k)}</b> ${ago2(e.date, e.time)}</span>` : "";
    }).filter(Boolean).join("");
    switch (t.tpl) {
      case "baby":
        return `${turnLine(t)}<div class="pxsum">${lastLine(["Feed", "Diaper", "Sleep"])}</div><p class="sub">Today: ${["Feed", "Diaper", "Sleep"].map((k) => {
          const n2 = L2.filter((e) => e.kind === k && e.date === td).length;
          return n2 + " " + { Feed: "feed", Diaper: "diaper", Sleep: "nap" }[k] + (n2 === 1 ? "" : "s");
        }).join(" \xB7 ")}</p>`;
      case "sick": {
        const m = last("Medicine"), tp = last("Temperature");
        return `<div class="pxsum">${m ? `<span><b>Last medicine</b> ${esc(m.f.med)} \xB7 ${ago2(m.date, m.time)}</span>` : ""}${tp ? `<span><b>Last temp</b> ${esc(tp.f.temp)}\xB0 \xB7 ${ago2(tp.date, tp.time)}</span>` : ""}</div>`;
      }
      case "days": {
        const r = L2.filter((e) => e.kind === "Today" && e.f.rate).slice(0, 30);
        if (!r.length) return "";
        const avg = r.reduce((s2, e) => s2 + parseInt(e.f.rate), 0) / r.length;
        return `<p class="sub">Average ${avg.toFixed(1)} of 5 over ${r.length} day${r.length > 1 ? "s" : ""} \xB7 ${L2.filter((e) => e.kind === "Flare" && parseD(e.date) >= addDays(today(), -30)).length} flares this month</p><div class="pxdays">${r.slice(0, 14).reverse().map((e) => `<i class="r${parseInt(e.f.rate)}" title="${esc(e.date)}"></i>`).join("")}</div>`;
      }
      case "therapy": {
        const mo = td.slice(0, 7);
        return `<p class="sub">${L2.filter((e) => e.kind === "Session" && e.date.startsWith(mo)).length} sessions this month \xB7 ${L2.filter((e) => e.kind === "Win" && e.date.startsWith(mo)).length} wins</p>`;
      }
      case "driving": {
        const all = mins(L2), night = mins(L2.filter((e) => e.f.when === "Night")), g = num(t.goal) || 50, g2 = num(t.goal2);
        return `<p class="sub"><b>${hrs(all)}</b> of ${g} hr${g2 ? ` \xB7 night <b>${hrs(night)}</b> of ${g2} hr` : ""}</p><div class="bar"><i style="width:${Math.min(100, all / 60 / g * 100)}%"></i></div>`;
      }
      case "homeschool": {
        const ys = dstr(yearStart()), Y = L2.filter((e) => e.date >= ys), dset = new Set(Y.map((e) => e.date)), by = {};
        for (const e of Y.filter((e2) => e2.kind === "Lesson")) by[e.f.subj || "Other"] = (by[e.f.subj || "Other"] || 0) + num(e.f.mins);
        return `<p class="sub"><b>${dset.size}</b> of ${num(t.goal) || 180} school days \xB7 ${hrs(mins(Y))} this school year</p>${Object.keys(by).length ? `<p class="sub">${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([s2, m]) => esc(s2) + " " + hrs(m)).join(" \xB7 ")}</p>` : ""}`;
      }
      case "calls": {
        const open2 = L2.filter((e) => e.f.fu && !e.f.ok);
        return open2.length ? `<p class="sub">${open2.length} waiting on a follow-up${open2.some((e) => parseD(e.f.fu) <= today()) ? ' \xB7 <b style="color:var(--coral)">some are due</b>' : ""}</p>` : "";
      }
      case "blood": {
        const r = last("Reading");
        return r ? `<div class="pxsum"><span><b>Last reading</b> ${esc(r.f.val)} \xB7 ${ago2(r.date, r.time)}</span>${last("Insulin") ? `<span><b>Insulin</b> ${ago2(last("Insulin").date, last("Insulin").time)}</span>` : ""}</div>` : "";
      }
      case "lifts": {
        const best = {};
        for (const e of L2.filter((e2) => e2.kind === "Set" && e2.f.ex && num(e2.f.wt))) {
          const k = e.f.ex;
          if (!best[k] || num(e.f.wt) > num(best[k].f.wt) || num(e.f.wt) === num(best[k].f.wt) && num(e.f.reps) > num(best[k].f.reps)) best[k] = e;
        }
        const wk2 = L2.filter((e) => parseD(e.date) >= addDays(today(), -6));
        return `<p class="sub">${new Set(wk2.map((e) => e.date)).size} workout day${new Set(wk2.map((e) => e.date)).size === 1 ? "" : "s"} this week</p>${Object.keys(best).length ? `<div class="pxsum">${Object.values(best).slice(0, 6).map((e) => `<span><b>${esc(e.f.ex)}</b> ${esc(e.f.wt)} lb${e.f.reps ? " \xD7 " + esc(e.f.reps) : ""}${e.date >= dstr(addDays(today(), -6)) ? " \u{1F389}" : ""}</span>`).join("")}</div>` : ""}`;
      }
      case "body": {
        const w = L2.filter((e) => e.kind === "Weigh-in");
        if (!w.length) return "";
        const first = w[w.length - 1], diff = num(w[0].f.val) - num(first.f.val);
        return `<p class="sub"><b>${esc(w[0].f.val)} lb</b> \xB7 ${diff === 0 ? "no change" : (diff > 0 ? "+" : "") + diff.toFixed(1) + " lb"} since ${fmtD(parseD(first.date))}</p><div class="pxtrend sm">${w.slice(0, 12).reverse().map((e) => {
          const vals = w.slice(0, 12).map((x) => num(x.f.val)), lo = Math.min(...vals) - 2, hi = Math.max(...vals);
          return `<div><i style="height:${Math.max(6, (num(e.f.val) - lo) / (hi - lo || 1) * 100)}%"></i></div>`;
        }).join("")}</div>`;
      }
      case "biz": {
        const y = String(today().getFullYear()), Y = L2.filter((e) => e.date.startsWith(y));
        const mi = Y.reduce((s2, e) => s2 + num(e.f.miles), 0), ex = Y.filter((e) => e.kind === "Expense").reduce((s2, e) => s2 + num(e.f.amt), 0), inc = Y.filter((e) => e.kind === "Income").reduce((s2, e) => s2 + num(e.f.amt), 0);
        return `<p class="sub">${y}: <b>${mi.toLocaleString()} miles</b> \xB7 expenses <b>${money(ex)}</b>${inc ? ` \xB7 income <b>${money(inc)}</b>` : ""}</p>`;
      }
      case "contrib": {
        const mo = td.slice(0, 7), by = {};
        for (const e of L2.filter((e2) => e2.date.startsWith(mo))) by[e.f.who || "?"] = (by[e.f.who || "?"] || 0) + num(e.f.amt);
        return Object.keys(by).length ? `<p class="sub">This month: ${Object.entries(by).map(([w, a]) => `<b>${esc(w)}</b> ${money(a)}`).join(" \xB7 ")}</p>` : "";
      }
      case "seizure": {
        const m = L2.filter((e) => e.kind === "Seizure" && parseD(e.date) >= addDays(today(), -30));
        return `<p class="sub">${m.length} in the last 30 days${last("Seizure") ? " \xB7 last " + ago2(last("Seizure").date, last("Seizure").time) : ""}</p>`;
      }
      default: {
        const e = L2[0];
        if (!e) return "";
        const vals = L2.filter((x) => x.f.val !== "" && x.f.val != null && parseD(x.date) >= addDays(today(), -30)).map((x) => num(x.f.val));
        return `<p class="sub">Last: ${esc(e.kind)} ${ago2(e.date, e.time)}${vals.length ? ` \xB7 30-day average ${(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)}${t.unit ? " " + esc(t.unit) : ""}` : ""}</p>`;
      }
    }
  }
  var openId = () => H().ui.trk;
  var setOpen = (id2) => {
    if (id2) H().ui.trk = id2;
    else delete H().ui.trk;
  };
  function trackerWidgets(max = 3) {
    if (!canUse(K3)) return "";
    const T2 = P5().trackers.slice(0, max);
    if (!T2.length) return "";
    return T2.map((t) => `<div class="card pxwid"><div class="sh"><button class="pxlink grow" data-act="pxTrGo" data-id="${t.id}"><b>${tplOf(t).em} ${esc(t.name)}</b></button></div>${summary(t)}<div class="row pxchips">${kindsOf(t).slice(0, 3).map((k) => `<button class="btn sm" data-act="pxTrAdd" data-id="${t.id}|${esc(k.k)}">+ ${esc(k.k)}</button>`).join("")}</div></div>`).join("");
  }
  function dayLines(ds2) {
    if (!canUse(K3)) return [];
    const p = P5(), out = [];
    for (const t of p.trackers) {
      if (!t.cal) continue;
      const E = p.tlog.filter((e) => e.tr === t.id && e.date === ds2);
      if (!E.length) continue;
      const n2 = (k) => E.filter((e) => e.kind === k).length, pl = (c, w) => c + " " + w + (c === 1 ? "" : "s");
      let line;
      switch (t.tpl) {
        case "baby":
          line = [n2("Feed") && pl(n2("Feed"), "feed"), n2("Diaper") && pl(n2("Diaper"), "diaper"), n2("Sleep") && pl(n2("Sleep"), "nap")].filter(Boolean).join(" \xB7 ") || pl(E.length, "note");
          break;
        case "lifts": {
          const ex = [...new Set(E.filter((e) => e.kind === "Set").map((e) => e.f.ex).filter(Boolean))];
          const cm = E.filter((e) => e.kind === "Cardio");
          line = [ex.length && "Lifting: " + ex.slice(0, 3).join(", "), ...cm.map((e) => `${e.f.ex || "Cardio"}${num(e.f.mins) ? " " + num(e.f.mins) + " min" : ""}`)].filter(Boolean).join(" \xB7 ");
          break;
        }
        case "body": {
          const w = E.filter((e) => e.kind === "Weigh-in").pop();
          line = w ? `Weigh-in ${w.f.val} lb` : "Measurements";
          break;
        }
        case "sick": {
          const tp = E.filter((e) => e.f.temp).map((e) => num(e.f.temp));
          line = [tp.length && `high ${Math.max(...tp)}\xB0`, n2("Medicine") && pl(n2("Medicine"), "dose") + " given"].filter(Boolean).join(" \xB7 ") || pl(E.length, "entry");
          break;
        }
        case "driving":
        case "homeschool":
          line = `${Math.round(mins(E))} min`;
          break;
        case "days": {
          const r = E.find((e) => e.kind === "Today" && e.f.rate);
          line = r ? `Day: ${r.f.rate}` : E.map((e) => e.kind).join(", ");
          break;
        }
        default:
          line = [...new Set(E.map((e) => e.kind))].map((k) => n2(k) > 1 ? `${n2(k)} \xD7 ${k}` : k).join(" \xB7 ");
      }
      out.push({ t, line: `${tplOf(t).em} ${t.name === tplOf(t).name || !TPL[t.tpl] ? "" : t.name + ": "}${line}` });
    }
    return out;
  }
  var trackerQuick = () => canUse(K3) ? P5().trackers.slice(0, 4).flatMap((t) => kindsOf(t).slice(0, 1).map((k) => [`pxTrAdd`, `${t.id}|${k.k}`, `${tplOf(t).em} ${k.k}`])) : [];
  function turnTonight(t) {
    const T2 = (t.turns || []).filter(Boolean);
    if (T2.length < 2) return "";
    const td = dstr(today());
    if (t.swap && t.swap[td]) return t.swap[td];
    const n2 = Math.floor((today() - new Date(2024, 0, 1)) / 864e5);
    return T2[n2 % T2.length];
  }
  function turnLine(t) {
    const w = turnTonight(t);
    return w ? `<p class="pxturn">\u{1F319} Tonight is <b>${esc(w)}</b>\u2019s turn <button class="btn link sm" data-act="pxTrSwap" data-id="${t.id}">Swap</button></p>` : `<p class="sub"><button class="btn link sm" data-act="pxTrTurns" data-id="${t.id}">Take turns at night?</button></p>`;
  }
  function vTrackers() {
    if (!canUse(K3)) return locked5(K3);
    const p = P5();
    const t = openId() && p.trackers.find((x) => x.id === openId());
    if (t) return vDetail(t);
    return `${trialNote5(K3)}<section class="sec"><div class="sh"><h2>Trackers</h2><button class="btn sm pri" data-act="pxTrNew">+ Tracker</button></div>
    ${p.trackers.map((t2) => {
      const T2 = tplOf(t2);
      return `<div class="card pxtr"><div class="sh"><button class="pxlink grow" data-act="pxTrOpen" data-id="${t2.id}"><h3>${T2.em} ${esc(t2.name)}${t2.who ? ` <span class="sub">\xB7 ${esc(memberName(t2.who) || t2.who)}</span>` : ""}</h3></button><button class="btn link sm pxcalbtn ${t2.cal ? "on" : ""}" data-act="pxTrCal" data-id="${t2.id}" aria-pressed="${!!t2.cal}" aria-label="${t2.cal ? "On your calendar \u2014 tap to remove" : "Add to your calendar"}">\u{1F4C5}${t2.cal ? " \u2713" : " +"}</button><button class="btn link sm" data-act="pxTrOpen" data-id="${t2.id}">History \u203A</button></div>
      ${summary(t2)}<div class="row pxchips" style="margin-top:8px">${kindsOf(t2).map((k) => `<button class="btn sm ${k === kindsOf(t2)[0] ? "pri" : ""}" data-act="pxTrAdd" data-id="${t2.id}|${esc(k.k)}">+ ${esc(k.k)}</button>`).join("")}</div></div>`;
    }).join("") || '<div class="card"><p>Track anything your family needs to remember: feeds and diapers, fevers and medicine, therapy sessions, driving hours, homeschool hours, calls with the insurance company \u2014 or make your own.</p><button class="btn pri" style="margin-top:10px" data-act="pxTrNew">Add a tracker</button></div>'}</section>`;
  }
  function vDetail(t) {
    const L2 = logOf(t.id), T2 = tplOf(t);
    const byDay = {};
    for (const e of L2.slice(0, 300)) (byDay[e.date] = byDay[e.date] || []).push(e);
    return `<div class="pxappbar" style="margin-top:6px;justify-content:flex-end"><button class="btn link sm" data-act="pxTrEdit" data-id="${t.id}">Tracker settings</button></div>
    <section class="sec"><div class="sh"><h2>${T2.em} ${esc(t.name)}</h2><button class="btn sm ${t.cal ? "pri" : ""}" data-act="pxTrCal" data-id="${t.id}" aria-pressed="${!!t.cal}">\u{1F4C5} ${t.cal ? "On my calendar" : "Add to calendar"}</button></div>${T2.note ? `<p class="note">${esc(T2.note)}</p>` : ""}${summary(t)}
    <div class="row pxchips" style="margin-top:8px">${kindsOf(t).map((k) => `<button class="btn sm" data-act="pxTrAdd" data-id="${t.id}|${esc(k.k)}">+ ${esc(k.k)}</button>`).join("")}<button class="btn sm" data-act="pxTrCsv" data-id="${t.id}">Share history</button></div></section>
    ${Object.keys(byDay).map((d) => `<section class="sec"><h3 class="pxgh">${d === dstr(today()) ? "Today" : fmtD(parseD(d)) + (d.slice(0, 4) !== String(today().getFullYear()) ? " " + d.slice(0, 4) : "")}</h3><div class="list">${byDay[d].map((e) => `<button class="item" data-act="pxTrEntry" data-id="${e.id}"><span class="when">${esc(e.time || "")}</span><span class="grow"><b>${esc(e.kind)}</b><span class="sub" style="display:block">${esc(describe(t, e))}${e.note ? (describe(t, e) ? " \xB7 " : "") + esc(e.note) : ""}</span>${Object.values(e.f).filter(Array.isArray).flat().length ? `<span class="pxthumbs">${Object.values(e.f).filter(Array.isArray).flat().slice(0, 4).map((id2) => `<img class="pxthumb" src="${window.BLOBU || ""}${esc(id2)}" alt="" loading="lazy">`).join("")}</span>` : ""}</span></button>`).join("")}</div></section>`).join("") || '<p class="empty">Nothing logged yet. Tap a button above \u2014 it takes two seconds.</p>'}`;
  }
  function entryForm(trId, kind, id2) {
    const p = P5();
    const t = p.trackers.find((x) => x.id === trId);
    if (!t) return;
    const e = p.tlog.find((x) => x.id === id2) || { date: dstr(today()), time: nowTime(), kind, f: {} };
    const K0 = kindsOf(t).find((k) => k.k === e.kind) || { fields: [] };
    H().openForm({
      title: `${tplOf(t).em} ${e.kind}`,
      note: tplOf(t).note || "",
      fields: [{ k: "date", label: "Date", type: "date", value: e.date, req: 1 }, { k: "time", label: "Time", type: "time", value: e.time }, ...K0.fields.map((x) => ({ ...x, k: "f_" + x.k, value: e.f[x.k] ?? (x.type === "select" ? (typeof x.options === "function" ? x.options() : x.options)[0] : x.type === "photos" ? [] : ""), options: ((o) => x.type === "select" ? o.map((v) => [v, v]) : o)(typeof x.options === "function" ? x.options() : x.options) })), { k: "note", label: "Notes", value: e.note || "" }],
      onSave: (v) => {
        const ff = {};
        for (const x of K0.fields) ff[x.k] = x.type === "check" ? !!v["f_" + x.k] : v["f_" + x.k];
        const o = { tr: trId, date: v.date, time: v.time, kind: e.kind, f: ff, note: v.note };
        if (id2) Object.assign(e, o);
        else {
          p.tlog.push({ id: uid(), ...o });
          toast(e.kind + " saved");
        }
        syncWorkouts();
      },
      onDelete: id2 ? () => {
        p.tlog = p.tlog.filter((x) => x.id !== id2);
        syncWorkouts();
      } : null
    });
  }
  function addTracker(tpl, who, name) {
    const p = P5();
    const T2 = TPL[tpl];
    if (!T2) return null;
    const t = { id: uid(), tpl, name: name || T2.name, who: who || "", goal: T2.goal || "", goal2: T2.goal2 || "" };
    p.trackers.push(t);
    return t;
  }
  var FOR = { baby: ["baby", "sick"], young: ["sick"], teens: ["driving"], blended: ["visits"], special: ["therapy", "days", "calls", "seizure"], sandwich: ["calls", "days"], grandkids: ["calls", "sick"], foster: ["visits", "calls"], military: ["calls"], single: ["sick"], chronic: ["days", "calls", "blood"], homeschool: ["homeschool"], multigen: ["contrib"], empty: ["calls"], rural: ["biz"], movers: ["calls"], student: [], teacher: [], fitness: ["lifts", "body"], landlord: ["calls", "biz"], homeowner: [] };
  function newSheet() {
    const types = (PX().profile || {}).types || [];
    const sug = [...new Set(types.flatMap((t) => FOR[t] || []))].filter((k) => TPL[k] && TPL_ORDER.includes(k));
    const rest = TPL_ORDER.filter((k) => !sug.includes(k));
    const opt = (k) => `<button class="addopt" data-act="pxTrMake" data-id="${k}"><b>${TPL[k].em} ${esc(TPL[k].name)}${P5().trackers.some((t) => t.tpl === k) ? " \u2713" : ""}</b><span class="sub">${esc(TPL[k].blurb)}</span></button>`;
    const custom = `<button class="addopt" data-act="pxTrCustom"><b>\u270F\uFE0F Make your own</b><span class="sub">Name it, pick your buttons and what to measure \u2014 for anything we didn\u2019t think of.</span></button>`;
    sheet(`<h2>Add a tracker</h2><p class="sub" style="margin:4px 0 12px">Only add what you need \u2014 you can remove any tracker later. One per child is fine.</p>
    ${sug.length ? `<h3 class="pxgh">Suggested for you</h3><div class="addgrid">${sug.map(opt).join("")}${custom}</div><details class="pxhelp" style="margin-top:12px"><summary>More trackers (${rest.length})</summary><div class="addgrid">${rest.map(opt).join("")}</div></details>` : `<div class="addgrid">${TPL_ORDER.map(opt).join("")}${custom}</div>`}`, "Add a tracker");
  }
  function trEdit(id2, tpl) {
    const p = P5();
    const t = p.trackers.find((x) => x.id === id2) || { tpl: tpl || "custom", btns: ["Entry"] };
    const custom = t.tpl === "custom";
    const fields = [{ k: "cal", label: "Show a daily summary on my calendar", type: "check", value: !!t.cal }, { k: "name", label: "Name", value: t.name || (TPL[t.tpl] || {}).name || "", req: 1, ph: custom ? "Allergy reactions, deployment countdown, chickens\u2026" : "" }, { k: "who", label: "Who it\u2019s for", type: "select", value: t.who || "", options: [["", "The whole family"], ...PX().members.map((m) => [m.id, m.name])] }];
    if (custom) fields.push({ k: "em", label: "Emoji (optional)", value: t.em || "" }, { k: "btns", label: "Buttons (comma separated)", value: (t.btns || []).join(", "), req: 1, ph: "Reaction, Medicine, Note" }, { k: "mlabel", label: "Something to measure (optional)", value: t.mlabel || "", ph: "Weight, reading, eggs" }, { k: "unit", label: "Unit (optional)", value: t.unit || "", ph: "lbs, mg/dL" }, { k: "tlabel", label: "A text box to fill in (optional)", value: t.tlabel || "", ph: "What happened" });
    if (t.tpl === "driving") fields.push({ k: "goal", label: "Hours your state requires", type: "number", value: t.goal }, { k: "goal2", label: "Night hours required", type: "number", value: t.goal2 });
    if (t.tpl === "homeschool") fields.push({ k: "goal", label: "School days required this year", type: "number", value: t.goal });
    H().openForm({
      title: id2 ? "Tracker settings" : "Make your own tracker",
      note: t.tpl === "driving" ? "Requirements differ by state \u2014 check your state\u2019s permit rules." : "",
      fields,
      onSave: (v) => {
        const o = { name: v.name, who: v.who, cal: !!v.cal };
        if (custom) Object.assign(o, { em: v.em ? [...v.em][0] : "", btns: String(v.btns).split(",").map((x) => x.trim()).filter(Boolean).slice(0, 6), mlabel: v.mlabel, unit: v.unit, tlabel: v.tlabel });
        if ("goal" in v) o.goal = num(v.goal) || "";
        if ("goal2" in v) o.goal2 = num(v.goal2) || "";
        if (id2) Object.assign(t, o);
        else {
          const nt = { id: uid(), tpl: "custom", ...o };
          p.trackers.push(nt);
          setOpen(nt.id);
        }
      },
      onDelete: id2 ? () => {
        p.trackers = p.trackers.filter((x) => x.id !== id2);
        p.tlog = p.tlog.filter((e) => e.tr !== id2);
        setOpen(null);
      } : null
    });
  }
  async function shareCsv(id2) {
    const t = P5().trackers.find((x) => x.id === id2);
    if (!t) return;
    const ks = [...new Set(kindsOf(t).flatMap((k) => k.fields.map((x) => x.k)))];
    const lab = (k) => (kindsOf(t).flatMap((x) => x.fields).find((x) => x.k === k) || {}).label || k;
    const csv = [["Date", "Time", "Entry", ...ks.map(lab), "Notes"].map(csvq).join(","), ...logOf(id2).slice().reverse().map((e) => [e.date, e.time, e.kind, ...ks.map((k) => Array.isArray(e.f[k]) ? e.f[k].length ? e.f[k].length + " photo(s) in the app" : "" : e.f[k] === true ? "yes" : e.f[k] === false ? "" : e.f[k]), e.note].map(csvq).join(","))].join("\n") + "\n";
    const name = `${t.name}${t.who ? " - " + (memberName(t.who) || "") : ""} ${dstr(today())}.csv`.replace(/[^\w .\-]/g, "");
    if (NATIVE) {
      const w = await Filesystem.writeFile({ path: name, directory: Directory.Cache, data: csv, encoding: Encoding.UTF8 });
      await Share.share({ title: name, files: [w.uri] }).catch(() => {
      });
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      a.download = name;
      a.click();
    }
  }
  function registerTrackers() {
    const H0 = H();
    H0.ICONSET.pulse = H0.ICONSET.pulse || "M3 12h4l3-7 4 14 3-7h4";
    if (!H0.MODX.some((m) => m.k === K3)) H0.MODX.push({ k: K3, name: "Trackers", icon: "pulse", view: vTrackers, title: "Trackers", on: false });
    act("pxTrNew", () => newSheet());
    act("pxTrCustom", () => {
      close();
      trEdit(null, "custom");
    });
    act("pxTrMake", (k) => {
      close();
      const t = addTracker(k);
      setOpen(t.id);
      commit();
      if (H().ui.tab !== K3) H().A.tab(K3);
      if (k === "driving" || k === "homeschool") trEdit(t.id);
    });
    act("pxTrOpen", (id2) => {
      setOpen(id2 || null);
      render();
      scrollTo(0, 0);
    });
    act("pxTrEdit", (id2) => trEdit(id2));
    act("pxTrAdd", (v) => {
      const i = v.indexOf("|");
      entryForm(v.slice(0, i), v.slice(i + 1));
    });
    act("pxTrEntry", (id2) => {
      const e = P5().tlog.find((x) => x.id === id2);
      if (e) entryForm(e.tr, e.kind, id2);
    });
    act("pxTrCsv", (id2) => shareCsv(id2));
    act("pxTrGo", (id2) => {
      setOpen(id2);
      H().A.tab(K3);
    });
    act("pxTrCal", (id2) => {
      const t = P5().trackers.find((x) => x.id === id2);
      if (t) {
        t.cal = !t.cal;
        commit();
        toast(t.cal ? "Daily summary added to your calendar" : "Taken off your calendar");
      }
    });
    act("pxTrTurns", (id2) => {
      const t = P5().trackers.find((x) => x.id === id2);
      if (t) H().openForm({ title: "Night turns", note: "Names take turns, one night each, in this order.", fields: [{ k: "turns", label: "Who takes turns (comma separated)", value: (t.turns || PX().members.filter((m) => m.role !== "kid").map((m) => m.name)).join(", "), req: 1 }], onSave: (v) => {
        t.turns = String(v.turns).split(",").map((x) => x.trim()).filter(Boolean).slice(0, 4);
      } });
    });
    act("pxTrSwap", (id2) => {
      const t = P5().trackers.find((x) => x.id === id2);
      if (!t) return;
      const T2 = t.turns || [], cur = turnTonight(t);
      t.swap = { [dstr(today())]: T2[(T2.indexOf(cur) + 1) % T2.length] };
      commit();
    });
    addAheadSource(() => canUse(K3) ? P5().tlog.filter((e) => e.f && e.f.fu && !e.f.ok && parseD(e.f.fu) <= addDays(today(), 1)).map((e) => ({ key: "tf|" + e.id + "|" + e.f.fu, when: parseD(e.f.fu), title: `Follow up with ${e.f.co || "them"}${e.f.ref ? " (ref " + e.f.ref + ")" : ""}`, why: e.f.said || "From your calls and claims log", act: "tab", id: K3, prio: 1 })) : []);
  }

  // src/plus/papers.js
  var K4 = "papers";
  var P6 = () => {
    const p = PX();
    p.docs = Array.isArray(p.docs) ? p.docs : [];
    p.binder = p.binder || {};
    return p;
  };
  var CATS2 = ["IDs and passports", "Birth, marriage and family", "Legal", "Insurance", "Medical", "Money and retirement", "Home and vehicles", "Kids and school", "Military", "Benefits", "Other"];
  var PRESETS3 = {
    "IDs and passports": ["Passport", "Driver\u2019s license", "State ID", "Social Security card", "Green card or visa"],
    "Birth, marriage and family": ["Birth certificate", "Marriage certificate", "Divorce decree", "Adoption papers", "Citizenship papers"],
    Legal: ["Will", "Trust", "Power of attorney", "Health care directive", "Guardianship papers", "Custody order", "Placement agreement"],
    Insurance: ["Health insurance card", "Life insurance policy", "Home or renters insurance", "Car insurance", "Disability insurance"],
    Medical: ["Immunization records", "Medicare card", "Medicaid card", "Medication list", "DNR or POLST"],
    "Money and retirement": ["Tax returns", "Retirement account statements", "Pension paperwork"],
    "Home and vehicles": ["House deed", "Mortgage papers", "Lease", "Car title"],
    "Kids and school": ["School enrollment papers", "IEP or 504 plan", "Report cards"],
    Military: ["Military ID", "DD-214", "Deployment orders", "PCS orders", "Family care plan"],
    Benefits: ["Social Security statement", "Benefits award letter", "SNAP or WIC card"],
    Other: []
  };
  var LEAD = (n2) => /passport/i.test(n2) ? 270 : 60;
  var BINDER = [
    ["first", "Who to call first", "Who should be told right away, and their phone numbers."],
    ["kids", "Who takes the kids", "Who you\u2019ve chosen to care for the kids, and where that\u2019s written down."],
    ["money", "Accounts and where money is", "Banks, retirement, investments, debts \u2014 the institution and who to call. No passwords or full account numbers."],
    ["ins", "Insurance and benefits", "Life insurance companies, policy holder and beneficiaries, employer benefits."],
    ["bills", "Bills that must keep getting paid", "Mortgage, utilities, insurance \u2014 and how they\u2019re paid."],
    ["digital", "Online accounts", "Email, photos, social media \u2014 what exists and what should happen to it. Where the password manager or recovery codes are kept, not the passwords."],
    ["pets", "Pets", "Who takes them and what they need."],
    ["wishes", "Wishes", "Medical wishes, funeral or memorial wishes, anything you want people to know."],
    ["pros", "Professionals", "Lawyer, financial advisor, accountant, employer HR."]
  ];
  var days3 = (d) => Math.round((d - today()) / 864e5);
  var whoName = (w) => w === "family" || !w ? "Family" : memberName(w) || w;
  function vPapers() {
    if (!canUse(K4)) return locked5(K4);
    const p = P6();
    const exp = p.docs.filter((d) => {
      const e = parseD(d.expires);
      return e && days3(e) <= LEAD(d.name);
    }).sort((a, b) => a.expires.localeCompare(b.expires));
    const todo = p.docs.filter((d) => !d.where && !(d.photos || []).length);
    const filled = BINDER.filter(([k]) => (p.binder[k] || "").trim()).length;
    const by = {};
    for (const d of p.docs) (by[d.cat || "Other"] = by[d.cat || "Other"] || []).push(d);
    return `${trialNote5(K4)}<section class="sec"><div class="card"><div class="sh"><h3>\u{1F5C2}\uFE0F If something happens to us</h3><span class="sub">${filled} of ${BINDER.length}</span></div><p class="sub" style="margin:4px 0 10px">The binder your family needs on the worst day: who to call, who takes the kids, where the money and papers are, and your wishes.</p><div class="bar"><i style="width:${filled / BINDER.length * 100}%"></i></div><div class="row" style="margin-top:10px"><button class="btn sm pri" data-act="pxBinder">${filled ? "Open the binder" : "Start the binder"}</button>${filled ? '<button class="btn sm" data-act="pxBinderShare">Share or print</button>' : ""}</div></div></section>
    ${exp.length ? `<section class="sec"><h2>Expiring</h2><div class="list">${exp.map((d) => {
      const e = parseD(d.expires);
      return `<button class="item" data-act="pxDoc" data-id="${d.id}"><span class="when ${days3(e) <= 60 ? "due" : ""}">${days3(e) < 0 ? "Expired" : fmtD(e) + " " + e.getFullYear()}</span><span class="grow"><b>${esc(d.name)}</b> \xB7 ${esc(whoName(d.who))}${/passport/i.test(d.name) && days3(e) > 0 ? '<span class="sub" style="display:block">Many countries won\u2019t let you in with under 6 months left.</span>' : ""}</span></button>`;
    }).join("")}</div></section>` : ""}
    <section class="sec"><div class="sh"><h2>Important papers</h2><button class="btn sm pri" data-act="pxDoc">+ Paper</button></div>
    ${todo.length ? `<p class="note">${todo.length} still need \u201Cwhere it\u2019s kept\u201D. When you find each one, write down where it lives.</p>` : ""}
    ${p.docs.length ? CATS2.filter((c) => by[c]).map((c) => `<h3 class="pxgh">${esc(c)}</h3><div class="list">${by[c].sort((a, b) => (a.who || "").localeCompare(b.who || "") || a.name.localeCompare(b.name)).map((d) => `<button class="item" data-act="pxDoc" data-id="${d.id}"><span class="grow"><b>${esc(d.name)}</b> <span class="sub">\xB7 ${esc(whoName(d.who))}</span><span class="sub" style="display:block">${d.where ? "\u{1F4CD} " + esc(d.where) : "<i>Where is it kept?</i>"}</span></span>${d.expires ? `<span class="tag ${days3(parseD(d.expires)) <= LEAD(d.name) ? "due" : ""}">exp ${esc(d.expires.slice(0, 7))}</span>` : ""}${(d.photos || []).length ? '<span class="sub">\u{1F4F7}</span>' : ""}</button>`).join("")}</div>`).join("") : '<p class="empty">Passports, birth certificates, wills, insurance, custody or guardianship papers \u2014 where each original is, and a reminder before anything expires.</p>'}
    <button class="btn sm" style="margin-top:12px" data-act="pxDocQuick">Add common papers</button></section>
    <p class="sub small">Don\u2019t store passwords or full ID and account numbers here. Write where things are kept and who to call.</p>`;
  }
  function docEdit(id2, preset) {
    const p = P6();
    const d = p.docs.find((x) => x.id === id2) || { name: preset ? preset[1] : "", cat: preset ? preset[0] : "Other", who: "family" };
    H().openForm({
      title: id2 ? d.name : "Add an important paper",
      fields: [
        { k: "name", label: "What", value: d.name, req: 1, ph: "Passport" },
        { k: "cat", label: "Kind", type: "select", value: d.cat, options: CATS2.map((c) => [c, c]) },
        { k: "who", label: "Whose", type: "select", value: d.who || "family", options: [["family", "The family"], ...PX().members.map((m) => [m.id, m.name]), ...(PX().care || []).map((c) => [c.name, c.name + (c.rel ? " (" + c.rel + ")" : "")])] },
        { k: "where", label: "Where the original is kept", value: d.where, ph: "Fireproof box in the closet, lawyer\u2019s office" },
        { k: "expires", label: "Expires (optional)", type: "date", value: d.expires },
        { k: "last4", label: "Last 4 digits only (optional)", value: d.last4, ph: "1234" },
        { k: "contact", label: "Who to call about it", value: d.contact, ph: "Agent, lawyer, office and phone" },
        { k: "photos", label: "Photo or scan (optional)", type: "photos", value: d.photos || [] },
        { k: "notes", label: "Notes", type: "textarea", value: d.notes || "" }
      ],
      check: (v) => v.last4 && String(v.last4).replace(/\D/g, "").length > 4 ? "Please keep only the last 4 digits here." : "",
      onSave: (v) => {
        const o = { ...v, last4: String(v.last4 || "").replace(/\D/g, "").slice(-4) };
        if (id2) Object.assign(d, o);
        else p.docs.push({ id: uid(), ...o });
      },
      onDelete: id2 ? () => {
        p.docs = p.docs.filter((x) => x.id !== id2);
      } : null
    });
  }
  function quickSheet() {
    sheet(`<h2>Add common papers</h2><p class="sub" style="margin:4px 0 12px">Tap the ones your family has. You can fill in where each is kept later.</p>${CATS2.filter((c) => PRESETS3[c].length).map((c) => `<h3 class="pxgh">${esc(c)}</h3><div class="row pxchips">${PRESETS3[c].map((n2) => `<button class="btn sm" data-act="pxDocPreset" data-id="${esc(c)}|${esc(n2)}">+ ${esc(n2)}</button>`).join("")}</div>`).join("")}`, "Add common papers");
  }
  function binderForm() {
    const b = P6().binder;
    H().openForm({
      title: "If something happens to us",
      note: "Fill in what you can \u2014 every section helps. Shared with your household like everything else. No passwords or full account numbers.",
      fields: BINDER.map(([k, l, ph]) => ({ k, label: l, type: "textarea", value: b[k] || "", ph })),
      onSave: (v) => {
        Object.assign(b, v);
        b.updated = dstr(today());
      }
    });
  }
  function binderHTML() {
    const p = P6(), b = p.binder;
    const by = {};
    for (const d of p.docs) (by[d.cat || "Other"] = by[d.cat || "Other"] || []).push(d);
    const body = BINDER.filter(([k]) => (b[k] || "").trim()).map(([k, l]) => `<h2>${esc(l)}</h2><p>${esc(b[k]).replace(/\n/g, "<br>")}</p>`).join("") + (p.docs.length ? `<h2>Where the important papers are</h2>${CATS2.filter((c) => by[c]).map((c) => `<h3>${esc(c)}</h3><table>${by[c].map((d) => `<tr><td><b>${esc(d.name)}</b> \xB7 ${esc(whoName(d.who))}</td><td>${esc(d.where || "not written down yet")}</td><td>${esc(d.contact || "")}</td></tr>`).join("")}</table>`).join("")}` : "");
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>If something happens to us</title><style>body{font:15px/1.55 -apple-system,system-ui,sans-serif;max-width:760px;margin:24px auto;padding:0 18px;color:#1d2a30}h1{margin:0}h2{margin:26px 0 6px;color:#0f4c5c;border-bottom:2px solid #0f4c5c;padding-bottom:4px}h3{margin:14px 0 4px}table{width:100%;border-collapse:collapse}td{padding:6px 8px 6px 0;border-bottom:1px solid #e3e8ea;vertical-align:top}.m{color:#5c6b70}</style></head><body><h1>If something happens to us</h1><p class="m">Last updated ${esc(b.updated || dstr(today()))}. Keep a printed copy with your will.</p>${body}</body></html>`;
  }
  async function shareBinder() {
    const html = binderHTML(), name = "If something happens to us.html";
    if (NATIVE) {
      const w = await Filesystem.writeFile({ path: name, directory: Directory.Cache, data: html, encoding: Encoding.UTF8 });
      await Share.share({ title: name, files: [w.uri] }).catch(() => {
      });
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
      a.download = name;
      a.click();
    }
  }
  function addPaper(cat, name, who) {
    const p = P6();
    if (p.docs.some((d) => d.name === name && (d.who || "family") === (who || "family"))) return;
    p.docs.push({ id: uid(), cat, name, who: who || "family" });
  }
  function registerPapers() {
    const H0 = H();
    H0.ICONSET.doc = H0.ICONSET.doc || "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6";
    if (!H0.MODX.some((m) => m.k === K4)) H0.MODX.push({ k: K4, name: "Papers", icon: "doc", view: vPapers, title: "Papers", on: false });
    act("pxDoc", (id2) => docEdit(id2));
    act("pxDocQuick", () => quickSheet());
    act("pxDocPreset", (v) => {
      const [c, n2] = v.split("|");
      addPaper(c, n2);
      commit();
      toast(n2 + " added");
    });
    act("pxBinder", () => binderForm());
    act("pxBinderShare", () => shareBinder());
    addAheadSource(() => canUse(K4) ? P6().docs.filter((d) => {
      const e = parseD(d.expires);
      return e && days3(e) <= LEAD(d.name) && days3(e) >= -30;
    }).map((d) => ({ key: "doc|" + d.id + "|" + d.expires, when: parseD(d.expires), title: `${whoName(d.who)}\u2019s ${d.name.toLowerCase()} ${days3(parseD(d.expires)) < 0 ? "has expired" : "expires " + fmtD(parseD(d.expires)) + " " + d.expires.slice(0, 4)}`, why: /passport/i.test(d.name) ? "Renewing can take weeks \u2014 start now if you have travel coming" : "Time to renew", act: "tab", id: K4, prio: days3(parseD(d.expires)) <= 30 ? 1 : 2 })) : []);
  }

  // src/plus/school.js
  var K5 = "school";
  var P7 = () => {
    const p = PX();
    p.sk = p.sk || {};
    for (const k of ["sdl", "smeet", "colleges"]) p[k] = Array.isArray(p[k]) ? p[k] : [];
    return p;
  };
  var kids2 = () => PX().members.filter((m) => m.role === "kid");
  var days4 = (d) => Math.round((d - today()) / 864e5);
  var when2 = (d) => {
    const n2 = days4(d);
    return n2 < 0 ? "Overdue" : n2 === 0 ? "Today" : n2 === 1 ? "Tomorrow" : fmtD(d);
  };
  var KINDS = ["Form", "Fee", "Registration", "Picture day", "Test", "Project", "Field trip", "Application", "Other"];
  var STATUS = ["Researching", "Applying", "Submitted", "Accepted", "Waitlisted", "Not accepted", "Going here!"];
  function vSchool() {
    if (!canUse(K5)) return locked5(K5);
    const p = P7(), K0 = kids2();
    if (!K0.length) return trialNote5(K5) + `<div class="card"><p>Add your kids first (Settings \u2192 People in your home, and list which names are kids).</p><button class="btn sm pri" data-act="pxSetMembers">Add people</button></div>`;
    const dl = p.sdl.filter((d) => !d.done).sort((a, b) => a.date.localeCompare(b.date));
    return `${trialNote5(K5)}<section class="sec"><div class="sh"><h2>Coming up</h2><button class="btn sm pri" data-act="pxSDl">+ Deadline</button></div>
    ${dl.length ? `<div class="list">${dl.slice(0, 12).map((d) => `<div class="item"><button class="chk" aria-pressed="false" data-act="pxSDlDone" data-id="${d.id}" aria-label="Done"></button><button class="grow pxlink" data-act="pxSDl" data-id="${d.id}"><b>${esc(d.title)}</b><span class="sub" style="display:block">${esc(memberName(d.kid) || "All kids")} \xB7 ${esc(d.kind)}${num(d.cost) ? " \xB7 " + money(d.cost) : ""}</span></button><span class="when ${days4(parseD(d.date)) <= 2 ? "due" : ""}">${when2(parseD(d.date))}</span></div>`).join("")}</div>` : '<p class="empty">Forms to sign, fees, registrations, picture day, projects \u2014 with a nudge before each is due.</p>'}</section>
    ${K0.map((k) => {
      const s2 = p.sk[k.id] || {};
      const iep = s2.iep || {};
      const cols = p.colleges.filter((c) => c.kid === k.id);
      const meets = p.smeet.filter((m) => m.kid === k.id).sort((a, b) => b.date.localeCompare(a.date));
      return `<section class="sec"><div class="sh"><h2 style="color:${esc(k.color || "inherit")}">${esc(k.name)}</h2><button class="btn sm" data-act="pxSKid" data-id="${k.id}">Edit</button></div><div class="card">
        ${s2.school || s2.grade ? `<p><b>${esc(s2.school || "")}</b>${s2.grade ? " \xB7 " + esc(s2.grade) : ""}</p>` : '<p class="sub">Add their school, grade and teacher.</p>'}
        ${[["Teacher", s2.teacher], ["Drop-off and pickup", s2.pickup], ["Bus", s2.bus], ["Lunch", s2.lunch], ["School office", s2.office]].filter((x) => x[1]).map(([l, v]) => `<p class="sub"><b>${l}:</b> ${esc(v)}</p>`).join("")}
        ${iep.type ? `<div class="pxiep"><p><b>${esc(iep.type)}</b>${iep.mgr ? " \xB7 case manager " + esc(iep.mgr) : ""}</p>${iep.review ? `<p class="sub">Annual review <b>${when2(parseD(iep.review))}${days4(parseD(iep.review)) > 1 ? " " + iep.review.slice(0, 4) : ""}</b>${iep.eval ? " \xB7 re-evaluation " + esc(iep.eval.slice(0, 7)) : ""}</p>` : ""}${iep.goals ? `<details class="pxhelp"><summary>Goals</summary><p class="pre">${esc(iep.goals)}</p></details>` : ""}${iep.acc ? `<details class="pxhelp"><summary>Accommodations</summary><p class="pre">${esc(iep.acc)}</p></details>` : ""}</div>` : ""}
        ${meets.length ? `<details class="pxhelp"><summary>Meeting notes (${meets.length})</summary>${meets.map((m) => `<button class="item pxrowbtn" data-act="pxSMeet" data-id="${k.id}|${m.id}"><span class="grow"><b>${esc(m.kind)}</b> \xB7 ${fmtD(parseD(m.date))} ${m.date.slice(0, 4)}<span class="sub" style="display:block">${esc((m.notes || "").slice(0, 90))}</span></span></button>`).join("")}</details>` : ""}
        ${cols.length ? `<h3 class="pxgh">College applications</h3><div class="list">${cols.sort((a, b) => (a.deadline || "9").localeCompare(b.deadline || "9")).map((c) => `<button class="item" data-act="pxSCol" data-id="${k.id}|${c.id}"><span class="grow"><b>${esc(c.name)}</b><span class="sub" style="display:block">${esc(c.plan || "")}${c.deadline ? " \xB7 due " + fmtD(parseD(c.deadline)) : ""}${c.aid ? " \xB7 aid due " + fmtD(parseD(c.aid)) : ""}</span></span><span class="tag ${/Accepted|Going/.test(c.status) ? "ok" : ""}">${esc(c.status)}</span></button>`).join("")}</div>` : ""}
        <div class="row" style="margin-top:10px"><button class="btn sm" data-act="pxSMeet" data-id="${k.id}|">+ Meeting notes</button><button class="btn sm" data-act="pxSIep" data-id="${k.id}">${iep.type ? "IEP/504 plan" : "+ IEP or 504 plan"}</button><button class="btn sm" data-act="pxSCol" data-id="${k.id}|">+ College</button></div></div></section>`;
    }).join("")}`;
  }
  function kidEdit(kid) {
    const p = P7();
    const s2 = p.sk[kid] = p.sk[kid] || {};
    H().openForm({
      title: memberName(kid) + "\u2019s school",
      fields: [
        { k: "school", label: "School", value: s2.school },
        { k: "grade", label: "Grade", value: s2.grade, ph: "3rd grade" },
        { k: "teacher", label: "Teacher(s) and how to reach them", value: s2.teacher },
        { k: "pickup", label: "Drop-off and pickup", value: s2.pickup, ph: "7:45 drop-off, 3:05 pickup at the side door" },
        { k: "bus", label: "Bus", value: s2.bus },
        { k: "lunch", label: "Lunch", value: s2.lunch, ph: "Lunch account, allergies on file" },
        { k: "office", label: "School office phone", value: s2.office }
      ],
      onSave: (v) => Object.assign(s2, v)
    });
  }
  function iepEdit(kid) {
    const p = P7();
    const s2 = p.sk[kid] = p.sk[kid] || {};
    const i = s2.iep = s2.iep || {};
    H().openForm({
      title: memberName(kid) + "\u2019s plan",
      note: "Keep the signed plan itself in Papers. This is your quick reference for meetings.",
      fields: [
        { k: "type", label: "Kind of plan", type: "select", value: i.type || "IEP", options: [["IEP", "IEP"], ["504 plan", "504 plan"], ["Other plan", "Other plan"], ["", "None"]] },
        { k: "mgr", label: "Case manager or contact", value: i.mgr },
        { k: "review", label: "Next annual review", type: "date", value: i.review },
        { k: "eval", label: "Next re-evaluation", type: "date", value: i.eval },
        { k: "goals", label: "Goals", type: "textarea", value: i.goals || "" },
        { k: "acc", label: "Accommodations and services", type: "textarea", value: i.acc || "", ph: "Extra time on tests, speech 2\xD730 min/week" }
      ],
      onSave: (v) => Object.assign(i, v)
    });
  }
  function meetEdit(v0) {
    const [kid, id2] = v0.split("|");
    const p = P7();
    const m = p.smeet.find((x) => x.id === id2) || { kid, date: dstr(today()), kind: "Parent-teacher conference" };
    H().openForm({
      title: id2 ? m.kind : "Meeting notes",
      fields: [
        { k: "kind", label: "Meeting", type: "list", value: m.kind, options: ["Parent-teacher conference", "IEP meeting", "504 meeting", "Counselor", "Principal", "Evaluation results"] },
        { k: "date", label: "Date", type: "date", value: m.date, req: 1 },
        { k: "who", label: "Who was there", value: m.who },
        { k: "notes", label: "What was said and decided", type: "textarea", value: m.notes || "", req: 1 },
        { k: "next", label: "Next steps and who does them", type: "textarea", value: m.next || "" }
      ],
      onSave: (v) => {
        if (id2) Object.assign(m, v);
        else p.smeet.push({ id: uid(), kid, ...v });
      },
      onDelete: id2 ? () => {
        p.smeet = p.smeet.filter((x) => x.id !== id2);
      } : null
    });
  }
  function colEdit(v0) {
    const [kid, id2] = v0.split("|");
    const p = P7();
    const c = p.colleges.find((x) => x.id === id2) || { kid, status: "Researching", plan: "Regular decision" };
    H().openForm({
      title: id2 ? c.name : "Add a college",
      fields: [
        { k: "name", label: "College", value: c.name, req: 1 },
        { k: "plan", label: "Applying", type: "select", value: c.plan, options: ["Early decision", "Early action", "Regular decision", "Rolling"].map((x) => [x, x]) },
        { k: "deadline", label: "Application due", type: "date", value: c.deadline },
        { k: "aid", label: "Financial aid forms due", type: "date", value: c.aid },
        { k: "status", label: "Status", type: "select", value: c.status, options: STATUS.map((x) => [x, x]) },
        { k: "fee", label: "Application fee ($)", type: "number", value: c.fee },
        { k: "notes", label: "Essays, recommendations, visits", type: "textarea", value: c.notes || "" }
      ],
      onSave: (v) => {
        if (id2) Object.assign(c, v);
        else p.colleges.push({ id: uid(), kid, ...v });
      },
      onDelete: id2 ? () => {
        p.colleges = p.colleges.filter((x) => x.id !== id2);
      } : null
    });
  }
  function dlEdit(id2) {
    const p = P7();
    const d = p.sdl.find((x) => x.id === id2) || { date: dstr(addDays(today(), 7)), kind: "Form", kid: (kids2()[0] || {}).id || "" };
    H().openForm({
      title: id2 ? d.title : "School deadline",
      fields: [
        { k: "title", label: "What", value: d.title, req: 1, ph: "Field trip form, camp registration" },
        { k: "kid", label: "For", type: "select", value: d.kid, options: [["", "All kids"], ...kids2().map((k) => [k.id, k.name])] },
        { k: "kind", label: "Kind", type: "select", value: d.kind, options: KINDS.map((x) => [x, x]) },
        { k: "date", label: "Due", type: "date", value: d.date, req: 1 },
        { k: "cost", label: "Cost ($, optional)", type: "number", value: d.cost },
        { k: "cal", label: "Show on the calendar", type: "check", value: !!d.cal },
        { k: "done", label: "Done", type: "check", value: !!d.done }
      ],
      onSave: (v) => {
        const did = id2 || uid();
        if (id2) Object.assign(d, v);
        else p.sdl.push({ id: did, ...v });
        const s2 = S2();
        s2.events = s2.events.filter((e) => e.src !== "school:" + did);
        const dd = parseD(v.date);
        if (v.cal && dd) s2.events.push({ id: uid(), title: (memberName(v.kid) ? memberName(v.kid) + ": " : "") + v.title, kind: "School", m: dd.getMonth() + 1, d: dd.getDate(), sy: dd.getFullYear(), y: "", rep: "none", once: true, len: 1, note: "", src: "school:" + did });
      },
      onDelete: id2 ? () => {
        p.sdl = p.sdl.filter((x) => x.id !== id2);
        S2().events = S2().events.filter((e) => e.src !== "school:" + id2);
      } : null
    });
  }
  function registerSchool() {
    const H0 = H();
    H0.ICONSET.cap = H0.ICONSET.cap || "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6";
    if (!H0.MODX.some((m) => m.k === K5)) H0.MODX.push({ k: K5, name: "School", icon: "cap", view: vSchool, title: "School", on: false });
    act("pxSKid", (id2) => kidEdit(id2));
    act("pxSIep", (id2) => iepEdit(id2));
    act("pxSMeet", (v) => meetEdit(v));
    act("pxSCol", (v) => colEdit(v));
    act("pxSDl", (id2) => dlEdit(id2));
    act("pxSDlDone", (id2) => {
      const d = P7().sdl.find((x) => x.id === id2);
      if (d) {
        d.done = true;
        commit();
      }
    });
    addAheadSource(() => {
      if (!canUse(K5)) return [];
      const p = P7(), out = [];
      for (const d of p.sdl) if (!d.done && parseD(d.date) && days4(parseD(d.date)) <= 3) out.push({ key: "sdl|" + d.id, when: parseD(d.date), title: `${memberName(d.kid) ? memberName(d.kid) + ": " : ""}${d.title} ${days4(parseD(d.date)) <= 1 ? when2(parseD(d.date)).toLowerCase() : "due " + when2(parseD(d.date))}`, why: d.kind + (num(d.cost) ? " \xB7 " + money(d.cost) : ""), act: "tab", id: K5, prio: 1 });
      for (const k in p.sk) {
        const i = (p.sk[k] || {}).iep;
        const r = i && parseD(i.review);
        if (r && days4(r) >= 0 && days4(r) <= 30) out.push({ key: "iep|" + k + "|" + i.review, when: r, title: `${memberName(k)}\u2019s ${i.type || "IEP"} review ${fmtD(r)}`, why: "Jot down what you want to ask for before the meeting", act: "tab", id: K5, prio: 2 });
      }
      for (const c of p.colleges) for (const [l, d] of [["application", c.deadline], ["financial aid forms", c.aid]]) {
        const x = parseD(d);
        if (x && days4(x) >= 0 && days4(x) <= 14 && !/Submitted|Accepted|Going|Not/.test(c.status)) out.push({ key: "col|" + c.id + "|" + l, when: x, title: `${c.name} ${l} due ${fmtD(x)}`, why: memberName(c.kid), act: "tab", id: K5, prio: 1 });
      }
      return out;
    });
  }

  // src/plus/student.js
  var K6 = "student";
  var P8 = () => {
    const p = PX();
    const s2 = p.st = p.st || {};
    for (const k of ["classes", "tasks", "tests", "study"]) s2[k] = Array.isArray(s2[k]) ? s2[k] : [];
    return s2;
  };
  var COLORS3 = ["#3a86ff", "#e76f51", "#2a9d8f", "#6a4c93", "#e9a03b", "#d62828", "#577590", "#bc6c25"];
  var GP = { "A+": 4, A: 4, "A-": 3.7, "B+": 3.3, B: 3, "B-": 2.7, "C+": 2.3, C: 2, "C-": 1.7, "D+": 1.3, D: 1, "D-": 0.7, F: 0 };
  var TYPES = ["Homework", "Reading", "Project", "Paper", "Lab", "Quiz prep", "Other"];
  var days5 = (d) => Math.round((d - today()) / 864e5);
  var when3 = (d) => {
    const n2 = days5(d);
    return n2 < 0 ? "Late" : n2 === 0 ? "Today" : n2 === 1 ? "Tomorrow" : n2 < 7 ? WD[d.getDay()].slice(0, 3) : fmtD(d);
  };
  var cls = (id2) => P8().classes.find((c) => c.id === id2) || { name: "No class", color: "#8a979b" };
  var dot = (c) => `<span class="pxcdot" style="background:${esc(c.color || "#8a979b")}"></span>`;
  function gpa() {
    const g = P8().classes.filter((c) => c.grade in GP);
    if (!g.length) return null;
    const cr = g.reduce((s2, c) => s2 + (num(c.credits) || 1), 0);
    return g.reduce((s2, c) => s2 + GP[c.grade] * (num(c.credits) || 1), 0) / cr;
  }
  var pct = (c) => {
    const t = P8().tests.filter((x) => x.cls === c.id && num(x.outOf));
    if (!t.length) return null;
    return t.reduce((s2, x) => s2 + num(x.score), 0) / t.reduce((s2, x) => s2 + num(x.outOf), 0) * 100;
  };
  var timerTick = null;
  function vStudent() {
    if (!canUse(K6)) return locked5(K6);
    const s2 = P8(), t = today(), dow = t.getDay(), g = gpa();
    const todayC = s2.classes.filter((c) => (c.days || []).includes(dow)).sort((a, b) => (a.start || "").localeCompare(b.start || ""));
    const due = s2.tasks.filter((x) => !x.done).sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));
    const tests = s2.tests.filter((x) => x.date && days5(parseD(x.date)) >= 0 && !num(x.score)).sort((a, b) => a.date.localeCompare(b.date));
    const wk2 = s2.study.filter((x) => parseD(x.date) >= addDays(t, -6));
    const wkBy = {};
    for (const x of wk2) wkBy[x.cls] = (wkBy[x.cls] || 0) + num(x.mins);
    const run = s2.timer && s2.timer.start;
    return `${trialNote5(K6)}<section class="sec"><div class="figs pxfigs"><div class="fig"><span class="l">GPA</span><span class="n num">${g == null ? "\u2014" : g.toFixed(2)}</span></div><div class="fig"><span class="l">Due this week</span><span class="n">${due.filter((x) => x.due && days5(parseD(x.due)) <= 6).length}</span></div><div class="fig"><span class="l">Tests coming</span><span class="n">${tests.filter((x) => days5(parseD(x.date)) <= 14).length}</span></div><div class="fig"><span class="l">Studied this week</span><span class="n">${Math.round(wk2.reduce((a, x) => a + num(x.mins), 0) / 6) / 10} hr</span></div></div></section>
    <section class="sec"><div class="card pxtimer"><div class="sh"><h3>\u23F1\uFE0F Study timer</h3>${run ? `<span class="pxbig sm" id="pxStT">0:00</span>` : ""}</div>
      ${run ? `<p class="sub">Studying ${esc(cls(s2.timer.cls).name)}</p><button class="btn pri" data-act="pxStTimer">Stop and save</button>` : `<div class="row pxchips">${s2.classes.map((c) => `<button class="btn sm" data-act="pxStTimer" data-id="${c.id}">${dot(c)} ${esc(c.name)}</button>`).join("") || '<span class="sub">Add your classes to start a timer.</span>'}</div>`}</div></section>
    ${todayC.length ? `<section class="sec"><h2>Today\u2019s classes</h2><div class="list">${todayC.map((c) => `<button class="item" data-act="pxStClass" data-id="${c.id}"><span class="when">${esc(c.start || "")}</span><span class="grow">${dot(c)} <b>${esc(c.name)}</b><span class="sub" style="display:block">${[c.room && "Room " + c.room, c.teacher].filter(Boolean).map(esc).join(" \xB7 ")}</span></span></button>`).join("")}</div></section>` : ""}
    <section class="sec"><div class="sh"><h2>Assignments</h2><button class="btn sm pri" data-act="pxStTask">+ Assignment</button></div>
    ${due.length ? `<div class="list">${due.slice(0, 20).map((x) => `<div class="item"><button class="chk" aria-pressed="false" data-act="pxStDone" data-id="${x.id}" aria-label="Done"></button><button class="grow pxlink" data-act="pxStTask" data-id="${x.id}">${dot(cls(x.cls))} <b>${esc(x.title)}</b><span class="sub" style="display:block">${esc(cls(x.cls).name)} \xB7 ${esc(x.type)}</span></button>${x.due ? `<span class="when ${days5(parseD(x.due)) <= 1 ? "due" : ""}">${when3(parseD(x.due))}</span>` : ""}</div>`).join("")}</div>` : '<p class="empty">Nothing due. Nice.</p>'}</section>
    <section class="sec"><div class="sh"><h2>Tests and quizzes</h2><button class="btn sm" data-act="pxStTest">+ Test</button></div>
    ${tests.length ? `<div class="list">${tests.map((x) => `<button class="item" data-act="pxStTest" data-id="${x.id}"><span class="when ${days5(parseD(x.date)) <= 2 ? "due" : ""}">${when3(parseD(x.date))}</span><span class="grow">${dot(cls(x.cls))} <b>${esc(x.title)}</b><span class="sub" style="display:block">${esc(cls(x.cls).name)}${x.topics ? " \xB7 " + esc(x.topics) : ""}</span></span></button>`).join("")}</div>` : '<p class="empty">Add tests to see them on your calendar and get a heads-up to study.</p>'}</section>
    <section class="sec"><div class="sh"><h2>Classes and grades</h2><button class="btn sm" data-act="pxStClass">+ Class</button></div>
    ${s2.classes.length ? `<div class="list">${s2.classes.map((c) => {
      const p = pct(c);
      return `<button class="item" data-act="pxStClass" data-id="${c.id}"><span class="grow">${dot(c)} <b>${esc(c.name)}</b><span class="sub" style="display:block">${(c.days || []).map((d) => WD[d].slice(0, 3)).join(" ")}${c.start ? " \xB7 " + esc(c.start) : ""}${wkBy[c.id] ? " \xB7 studied " + Math.round(wkBy[c.id]) + " min this week" : ""}</span></span>${p != null ? `<span class="sub">${p.toFixed(0)}%</span>` : ""}${c.grade ? `<span class="tag ok">${esc(c.grade)}</span>` : ""}</button>`;
    }).join("")}</div>` : '<p class="empty">Add each class with its days, time, room and teacher.</p>'}
    ${s2.tests.some((x) => num(x.score)) ? `<details class="pxhelp"><summary>Scores</summary>${s2.tests.filter((x) => num(x.score)).sort((a, b) => b.date.localeCompare(a.date)).map((x) => `<button class="item pxrowbtn" data-act="pxStTest" data-id="${x.id}"><span class="grow">${dot(cls(x.cls))} ${esc(x.title)}<span class="sub" style="display:block">${fmtD(parseD(x.date))}</span></span><span class="num">${esc(x.score)}/${esc(x.outOf)}</span></button>`).join("")}</details>` : ""}</section>`;
  }
  function classEdit(id2) {
    const s2 = P8();
    const c = s2.classes.find((x) => x.id === id2) || { days: [1, 2, 3, 4, 5], color: COLORS3[s2.classes.length % COLORS3.length], credits: 1 };
    H().openForm({
      title: id2 ? c.name : "Add a class",
      fields: [
        { k: "name", label: "Class", value: c.name, req: 1, ph: "Biology" },
        { k: "teacher", label: "Teacher", value: c.teacher },
        { k: "room", label: "Room", value: c.room },
        { k: "days", label: "Days", type: "multi", value: (c.days || []).map(String), options: [1, 2, 3, 4, 5, 6, 0].map((d) => [String(d), WD[d].slice(0, 3)]) },
        { k: "start", label: "Starts", type: "time", value: c.start },
        { k: "end", label: "Ends", type: "time", value: c.end },
        { k: "grade", label: "Current grade", type: "select", value: c.grade || "", options: [["", "Not yet"], ...Object.keys(GP).map((g) => [g, g])] },
        { k: "credits", label: "Credits (for GPA)", type: "number", value: c.credits },
        { k: "color", label: "Color", type: "select", value: c.color, options: COLORS3.map((x, i) => [x, ["Blue", "Coral", "Teal", "Purple", "Gold", "Red", "Slate", "Brown"][i]]) }
      ],
      onSave: (v) => {
        const o = { ...v, days: (v.days || []).map(Number), credits: num(v.credits) || 1 };
        if (id2) Object.assign(c, o);
        else s2.classes.push({ id: uid(), ...o });
      },
      onDelete: id2 ? () => {
        s2.classes = s2.classes.filter((x) => x.id !== id2);
      } : null
    });
  }
  function taskEdit(id2) {
    const s2 = P8();
    const x = s2.tasks.find((t) => t.id === id2) || { due: dstr(addDays(today(), 1)), type: "Homework", cls: (s2.classes[0] || {}).id || "" };
    H().openForm({
      title: id2 ? x.title : "Add an assignment",
      fields: [
        { k: "title", label: "Assignment", value: x.title, req: 1, ph: "Chapter 4 questions" },
        { k: "cls", label: "Class", type: "select", value: x.cls, options: [["", "No class"], ...s2.classes.map((c) => [c.id, c.name])] },
        { k: "type", label: "Kind", type: "select", value: x.type, options: TYPES.map((t) => [t, t]) },
        { k: "due", label: "Due", type: "date", value: x.due },
        { k: "notes", label: "Notes", type: "textarea", value: x.notes || "" },
        { k: "done", label: "Done", type: "check", value: !!x.done }
      ],
      onSave: (v) => {
        if (id2) Object.assign(x, v);
        else s2.tasks.push({ id: uid(), ...v });
      },
      onDelete: id2 ? () => {
        s2.tasks = s2.tasks.filter((t) => t.id !== id2);
      } : null
    });
  }
  function testEdit(id2) {
    const s2 = P8();
    const x = s2.tests.find((t) => t.id === id2) || { date: dstr(addDays(today(), 7)), cls: (s2.classes[0] || {}).id || "", cal: true };
    H().openForm({
      title: id2 ? x.title : "Add a test or quiz",
      fields: [
        { k: "title", label: "Test", value: x.title, req: 1, ph: "Unit 3 test" },
        { k: "cls", label: "Class", type: "select", value: x.cls, options: [["", "No class"], ...s2.classes.map((c) => [c.id, c.name])] },
        { k: "date", label: "Date", type: "date", value: x.date, req: 1 },
        { k: "topics", label: "What\u2019s on it", value: x.topics },
        { k: "score", label: "Score (after)", type: "number", value: x.score },
        { k: "outOf", label: "Out of", type: "number", value: x.outOf || 100 },
        { k: "cal", label: "Show on the calendar", type: "check", value: !!x.cal }
      ],
      onSave: (v) => {
        const tid = id2 || uid();
        if (id2) Object.assign(x, v);
        else s2.tests.push({ id: tid, ...v });
        const st2 = S2();
        st2.events = st2.events.filter((e) => e.src !== "st:" + tid);
        const d = parseD(v.date);
        if (v.cal && d) st2.events.push({ id: uid(), title: `${cls(v.cls).name === "No class" ? "" : cls(v.cls).name + " "}${v.title}`, kind: "School", m: d.getMonth() + 1, d: d.getDate(), sy: d.getFullYear(), y: "", rep: "none", once: true, len: 1, note: v.topics || "", src: "st:" + tid });
      },
      onDelete: id2 ? () => {
        s2.tests = s2.tests.filter((t) => t.id !== id2);
        S2().events = S2().events.filter((e) => e.src !== "st:" + id2);
      } : null
    });
  }
  function tick() {
    clearInterval(timerTick);
    timerTick = setInterval(() => {
      const el2 = document.getElementById("pxStT");
      const s2 = PX().st;
      if (!el2 || !s2 || !s2.timer) {
        clearInterval(timerTick);
        return;
      }
      const sec3 = Math.floor((Date.now() - s2.timer.start) / 1e3);
      el2.textContent = Math.floor(sec3 / 60) + ":" + String(sec3 % 60).padStart(2, "0");
    }, 1e3);
  }
  function registerStudent() {
    const H0 = H();
    H0.ICONSET.backpack = H0.ICONSET.backpack || "M8 6V4h8v2M5 8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12H5zM9 13h6v4H9z";
    if (!H0.MODX.some((m) => m.k === K6)) H0.MODX.push({ k: K6, name: "Student", icon: "backpack", view: vStudent, title: "Student Planner", on: false });
    act("pxStClass", (id2) => classEdit(id2));
    act("pxStTask", (id2) => taskEdit(id2));
    act("pxStTest", (id2) => testEdit(id2));
    act("pxStDone", (id2) => {
      const x = P8().tasks.find((t) => t.id === id2);
      if (x) {
        x.done = true;
        commit();
        toast("Done \u2713");
      }
    });
    act("pxStTimer", (clsId) => {
      const s2 = P8();
      if (s2.timer && s2.timer.start) {
        const m = Math.max(1, Math.round((Date.now() - s2.timer.start) / 6e4));
        s2.study.push({ id: uid(), cls: s2.timer.cls, date: dstr(today()), mins: m });
        s2.timer = null;
        commit();
        toast(`Saved ${m} min`);
      } else {
        s2.timer = { cls: clsId, start: Date.now() };
        commit();
        tick();
      }
    });
    addAheadSource(() => {
      if (!canUse(K6)) return [];
      const s2 = P8(), out = [];
      for (const x of s2.tasks) if (!x.done && x.due && days5(parseD(x.due)) <= 1) out.push({ key: "stt|" + x.id, when: parseD(x.due), title: `${x.title} ${days5(parseD(x.due)) < 0 ? "is late" : "due " + when3(parseD(x.due)).toLowerCase()}`, why: cls(x.cls).name, act: "tab", id: K6, prio: 1 });
      for (const x of s2.tests) if (!num(x.score) && x.date && days5(parseD(x.date)) >= 0 && days5(parseD(x.date)) <= 3) out.push({ key: "stx|" + x.id, when: parseD(x.date), title: `${cls(x.cls).name} test ${days5(parseD(x.date)) <= 1 ? when3(parseD(x.date)).toLowerCase() : "on " + WD[parseD(x.date).getDay()]}`, why: x.topics ? "Study: " + x.topics : "Time to study", act: "tab", id: K6, prio: 1 });
      return out;
    });
    setTimeout(() => {
      if ((PX().st || {}).timer) tick();
    }, 500);
  }

  // src/plus/teacher.js
  var K7 = "teacher";
  var P9 = () => {
    const p = PX();
    const t = p.tc = p.tc || {};
    for (const k of ["periods", "todo", "contacts", "spend"]) t[k] = Array.isArray(t[k]) ? t[k] : [];
    t.plans = t.plans || {};
    return t;
  };
  var days6 = (d) => Math.round((d - today()) / 864e5);
  var monday = (d) => {
    const x = new Date(d);
    x.setDate(x.getDate() - (x.getDay() + 6) % 7);
    return x;
  };
  var wk = 0;
  var day = null;
  var sec2 = () => H().ui.tcs || "plan";
  var KINDS2 = ["Grading", "Report cards", "Parent email", "Meeting", "Copies and prep", "Duty", "Other"];
  function vTeacher() {
    if (!canUse(K7)) return locked5(K7);
    const t = P9();
    const open2 = t.todo.filter((x) => !x.done).length, fu = t.contacts.filter((c) => c.follow && !c.done).length;
    const menu = sec2() === "plan" ? tiles([["tcs=todo", "To-do", open2 ? open2 + " open" : "Grading, report cards, meetings"], ["tcs=parents", "Parent contact log", fu ? fu + " need a follow-up" : "Calls, emails and meetings"], ["tcs=spend", "Classroom spending", "What you spent and what\u2019s been paid back"]], true) : "";
    return `${trialNote5(K7)}${menu}${{ plan: vPlan, todo: vTodo, parents: vParents, spend: vSpend }[sec2()]()}`;
  }
  function vPlan() {
    const t = P9(), m = addDays(monday(today()), wk * 7);
    const sel = day != null ? day : wk === 0 ? Math.min(4, Math.max(0, (today().getDay() + 6) % 7)) : 0;
    const d = addDays(m, sel), ds2 = dstr(d), dow = d.getDay();
    const per = t.periods.filter((p) => !(p.days || []).length || p.days.includes(dow)).sort((a, b) => (a.start || "").localeCompare(b.start || ""));
    return `<section class="sec"><div class="sh"><button class="btn link sm" data-act="pxTcWk" data-id="-1">\u2039 Last week</button><b>Week of ${fmtD(m)}</b><button class="btn link sm" data-act="pxTcWk" data-id="1">Next \u203A</button></div>
    <div class="pxweek pxweek5">${[0, 1, 2, 3, 4].map((i) => {
      const x = addDays(m, i), n2 = t.periods.filter((p) => t.plans[dstr(x) + "|" + p.id]).length;
      return `<button class="${i === sel ? "a" : ""}" data-act="pxTcDay" data-id="${i}"><span>${WD[x.getDay()].slice(0, 3)}</span><b>${x.getDate()}</b>${n2 ? `<em>${n2}</em>` : ""}</button>`;
    }).join("")}</div></section>
    <section class="sec"><div class="sh"><h2>${WD[dow]}</h2><button class="btn sm" data-act="pxTcPeriod">+ Class period</button></div>
    ${per.map((p) => {
      const pl = t.plans[ds2 + "|" + p.id] || {};
      return `<div class="card"><div class="sh"><h3>${esc(p.name)}</h3><span class="sub">${esc(p.start || "")}${p.room ? " \xB7 " + esc(p.room) : ""}</span></div>
      ${pl.obj || pl.act ? `${pl.obj ? `<p><b>Goal:</b> ${esc(pl.obj)}</p>` : ""}${pl.act ? `<p class="pre">${esc(pl.act)}</p>` : ""}${pl.hw ? `<p class="sub"><b>Homework:</b> ${esc(pl.hw)}</p>` : ""}${pl.mats ? `<p class="sub"><b>Materials:</b> ${esc(pl.mats)}</p>` : ""}` : '<p class="sub">No plan yet.</p>'}
      <div class="row" style="margin-top:8px"><button class="btn sm ${pl.obj || pl.act ? "" : "pri"}" data-act="pxTcPlan" data-id="${ds2}|${p.id}">${pl.obj || pl.act ? "Edit plan" : "Plan it"}</button><button class="btn sm" data-act="pxTcCopy" data-id="${ds2}|${p.id}">Copy from last week</button><button class="btn link sm" data-act="pxTcPeriod" data-id="${p.id}">Period settings</button></div></div>`;
    }).join("") || '<p class="empty">Add your class periods \u2014 name, time, room and which days they meet \u2014 then plan each day.</p>'}</section>`;
  }
  function vTodo() {
    const t = P9();
    const open2 = t.todo.filter((x) => !x.done).sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));
    return `<section class="sec"><div class="sh"><h2>To-do</h2><button class="btn sm pri" data-act="pxTcTodo">+ To-do</button></div>
    ${open2.length ? `<div class="list">${open2.map((x) => `<div class="item"><button class="chk" aria-pressed="false" data-act="pxTcDone" data-id="${x.id}" aria-label="Done"></button><button class="grow pxlink" data-act="pxTcTodo" data-id="${x.id}"><b>${esc(x.title)}</b><span class="sub" style="display:block">${esc(x.kind)}</span></button>${x.due ? `<span class="when ${days6(parseD(x.due)) <= 1 ? "due" : ""}">${days6(parseD(x.due)) < 0 ? "Late" : days6(parseD(x.due)) === 0 ? "Today" : fmtD(parseD(x.due))}</span>` : ""}</div>`).join("")}</div>` : '<p class="empty">Grading, report cards, emails, meetings, copies \u2014 with dates.</p>'}</section>`;
  }
  function vParents() {
    const t = P9();
    const list = t.contacts.slice().sort((a, b) => b.date.localeCompare(a.date));
    const fu = list.filter((c) => c.follow && !c.done);
    return `<section class="sec"><div class="sh"><h2>Parent contact log</h2><button class="btn sm pri" data-act="pxTcContact">+ Contact</button></div><p class="sub">Use first names or initials. Keep grades and official records in your school\u2019s systems.</p>
    ${fu.length ? `<p class="note">${fu.length} need a follow-up.</p>` : ""}
    ${list.length ? `<div class="list">${list.map((c) => `<button class="item" data-act="pxTcContact" data-id="${c.id}"><span class="when">${fmtD(parseD(c.date))}</span><span class="grow"><b>${esc(c.who)}</b> \xB7 ${esc(c.how)}<span class="sub" style="display:block">${esc(c.about || "")}</span></span>${c.follow && !c.done ? `<span class="tag due">follow up ${fmtD(parseD(c.follow))}</span>` : ""}</button>`).join("")}</div>` : '<p class="empty">Every call, email and meeting with a parent \u2014 what was said and when to follow up.</p>'}</section>`;
  }
  function vSpend() {
    const t = P9();
    const y = String(today().getFullYear());
    const Y = t.spend.filter((x) => x.date.slice(0, 4) === y);
    const tot = Y.reduce((s2, x) => s2 + num(x.amt), 0), back = Y.filter((x) => x.reimb === "yes").reduce((s2, x) => s2 + num(x.amt), 0), wait = Y.filter((x) => x.reimb === "asked").reduce((s2, x) => s2 + num(x.amt), 0);
    return `<section class="sec"><div class="figs pxfigs"><div class="fig"><span class="l">Spent in ${y}</span><span class="n num">${money(tot)}</span></div><div class="fig"><span class="l">Paid back</span><span class="n num">${money(back)}</span></div><div class="fig"><span class="l">Waiting on</span><span class="n num">${money(wait)}</span></div><div class="fig"><span class="l">Out of pocket</span><span class="n num">${money(tot - back - wait)}</span></div></div>
    <div class="sh" style="margin-top:14px"><h2>Classroom spending</h2><button class="btn sm pri" data-act="pxTcSpend">+ Purchase</button></div>
    ${Y.length ? `<div class="list">${Y.slice().sort((a, b) => b.date.localeCompare(a.date)).map((x) => `<button class="item" data-act="pxTcSpend" data-id="${x.id}"><span class="when">${fmtD(parseD(x.date))}</span><span class="grow">${esc(x.what)}<span class="sub" style="display:block">${esc(x.where || "")}${x.reimb === "yes" ? " \xB7 paid back" : x.reimb === "asked" ? " \xB7 asked to be paid back" : ""}${(x.photos || []).length ? " \xB7 \u{1F4F7} receipt" : ""}</span></span><span class="num">${money(x.amt)}</span></button>`).join("")}</div>` : '<p class="empty">Supplies, books, snacks, prizes \u2014 what you spent, receipts, and what\u2019s been paid back. Handy at tax time.</p>'}</section>`;
  }
  function periodEdit(id2) {
    const t = P9();
    const p = t.periods.find((x) => x.id === id2) || { days: [1, 2, 3, 4, 5] };
    H().openForm({
      title: id2 ? p.name : "Add a class period",
      fields: [
        { k: "name", label: "Class", value: p.name, req: 1, ph: "2nd period \u2013 Algebra I" },
        { k: "start", label: "Starts", type: "time", value: p.start },
        { k: "room", label: "Room", value: p.room },
        { k: "days", label: "Meets on", type: "multi", value: (p.days || []).map(String), options: [1, 2, 3, 4, 5].map((d) => [String(d), WD[d].slice(0, 3)]) }
      ],
      onSave: (v) => {
        const o = { ...v, days: (v.days || []).map(Number) };
        if (id2) Object.assign(p, o);
        else t.periods.push({ id: uid(), ...o });
      },
      onDelete: id2 ? () => {
        t.periods = t.periods.filter((x) => x.id !== id2);
      } : null
    });
  }
  function planEdit(key) {
    const t = P9();
    const [ds2, pid] = key.split("|");
    const p = t.periods.find((x) => x.id === pid) || {};
    const pl = t.plans[key] || {};
    H().openForm({
      title: `${p.name} \xB7 ${WD[parseD(ds2).getDay()]}`,
      fields: [
        { k: "obj", label: "Goal for today", value: pl.obj, ph: "Students can solve two-step equations" },
        { k: "act", label: "Plan", type: "textarea", value: pl.act || "", ph: "Warm-up\nMini lesson\nPartner practice\nExit ticket" },
        { k: "hw", label: "Homework", value: pl.hw },
        { k: "mats", label: "Materials and copies", value: pl.mats },
        { k: "notes", label: "How it went", type: "textarea", value: pl.notes || "" }
      ],
      onSave: (v) => {
        t.plans[key] = { ...v };
      },
      onDelete: t.plans[key] ? () => {
        delete t.plans[key];
      } : null
    });
  }
  function registerTeacher() {
    const H0 = H();
    H0.ICONSET.apple = H0.ICONSET.apple || "M12 7c-2-2-7-2-7 4s4 10 7 9c3 1 7-3 7-9s-5-6-7-4zM12 7c0-2 1-4 3-4";
    if (!H0.MODX.some((m) => m.k === K7)) H0.MODX.push({ k: K7, name: "Teacher", icon: "apple", view: vTeacher, title: "Teacher Planner", on: false });
    act("pxTcSub", (k) => {
      H().ui.tcs = k === "plan" ? void 0 : k;
      render();
    });
    act("pxTcWk", (n2) => {
      wk += +n2;
      day = 0;
      render();
    });
    act("pxTcDay", (i) => {
      day = +i;
      render();
    });
    act("pxTcPeriod", (id2) => periodEdit(id2));
    act("pxTcPlan", (k) => planEdit(k));
    act("pxTcCopy", (key) => {
      const t = P9();
      const [ds2, pid] = key.split("|");
      const prev = t.plans[dstr(addDays(parseD(ds2), -7)) + "|" + pid];
      if (!prev) return toast("Nothing planned last week for this class");
      t.plans[key] = { ...prev, notes: "" };
      commit();
      toast("Copied \u2014 edit what\u2019s different");
    });
    act("pxTcTodo", (id2) => {
      const t = P9();
      const x = t.todo.find((y) => y.id === id2) || { kind: "Grading", due: dstr(addDays(today(), 2)) };
      H().openForm({ title: id2 ? x.title : "Add a to-do", fields: [{ k: "title", label: "What", value: x.title, req: 1, ph: "Grade unit 3 tests" }, { k: "kind", label: "Kind", type: "select", value: x.kind, options: KINDS2.map((k) => [k, k]) }, { k: "due", label: "Due", type: "date", value: x.due }, { k: "done", label: "Done", type: "check", value: !!x.done }], onSave: (v) => {
        if (id2) Object.assign(x, v);
        else t.todo.push({ id: uid(), ...v });
      }, onDelete: id2 ? () => {
        t.todo = t.todo.filter((y) => y.id !== id2);
      } : null });
    });
    act("pxTcDone", (id2) => {
      const x = P9().todo.find((y) => y.id === id2);
      if (x) {
        x.done = true;
        commit();
      }
    });
    act("pxTcContact", (id2) => {
      const t = P9();
      const c = t.contacts.find((y) => y.id === id2) || { date: dstr(today()), how: "Email" };
      H().openForm({ title: id2 ? "Parent contact" : "Log a parent contact", fields: [{ k: "who", label: "Student (first name or initials)", value: c.who, req: 1 }, { k: "how", label: "How", type: "select", value: c.how, options: ["Email", "Phone call", "Meeting", "Note home", "Text or app message"].map((k) => [k, k]) }, { k: "date", label: "Date", type: "date", value: c.date, req: 1 }, { k: "about", label: "What it was about", value: c.about }, { k: "notes", label: "Notes", type: "textarea", value: c.notes || "" }, { k: "follow", label: "Follow up by", type: "date", value: c.follow }, { k: "done", label: "Followed up", type: "check", value: !!c.done }], check: (v) => v.who && v.who.trim().split(/\s+/).length > 2 ? "Use a first name or initials only." : "", onSave: (v) => {
        if (id2) Object.assign(c, v);
        else t.contacts.push({ id: uid(), ...v });
      }, onDelete: id2 ? () => {
        t.contacts = t.contacts.filter((y) => y.id !== id2);
      } : null });
    });
    act("pxTcSpend", (id2) => {
      const t = P9();
      const x = t.spend.find((y) => y.id === id2) || { date: dstr(today()), reimb: "no" };
      H().openForm({ title: id2 ? x.what : "Classroom purchase", fields: [{ k: "what", label: "What", value: x.what, req: 1, ph: "Dry-erase markers" }, { k: "amt", label: "Amount ($)", type: "number", value: x.amt, req: 1 }, { k: "date", label: "Date", type: "date", value: x.date }, { k: "where", label: "Where", value: x.where }, { k: "reimb", label: "Paid back?", type: "select", value: x.reimb, options: [["no", "No"], ["asked", "Asked for it"], ["yes", "Yes, paid back"]] }, { k: "photos", label: "Receipt", type: "photos", value: x.photos || [] }], onSave: (v) => {
        const o = { ...v, amt: num(v.amt) };
        if (id2) Object.assign(x, o);
        else t.spend.push({ id: uid(), ...o });
      }, onDelete: id2 ? () => {
        t.spend = t.spend.filter((y) => y.id !== id2);
      } : null });
    });
    addAheadSource(() => {
      if (!canUse(K7)) return [];
      const t = P9(), out = [];
      for (const x of t.todo) if (!x.done && x.due && days6(parseD(x.due)) <= 1) out.push({ key: "tct|" + x.id, when: parseD(x.due), title: `${x.title} ${days6(parseD(x.due)) < 0 ? "is late" : "due " + (days6(parseD(x.due)) ? "tomorrow" : "today")}`, why: x.kind, act: "tab", id: K7, prio: 1 });
      for (const c of t.contacts) if (c.follow && !c.done && days6(parseD(c.follow)) <= 0) out.push({ key: "tcc|" + c.id, when: parseD(c.follow), title: `Follow up with ${c.who}\u2019s family`, why: c.about || "", act: "tab", id: K7, prio: 2 });
      const m = monday(addDays(today(), 7));
      if (today().getDay() >= 5 || today().getDay() === 0) {
        const n2 = t.periods.length, planned = t.periods.filter((p) => [0, 1, 2, 3, 4].some((i) => t.plans[dstr(addDays(m, i)) + "|" + p.id])).length;
        if (n2 && planned < n2) out.push({ key: "tcw|" + dstr(m), when: m, title: "Plan next week\u2019s lessons", why: `${n2 - planned} of ${n2} classes still need plans`, act: "tab", id: K7, prio: 3 });
      }
      return out;
    });
  }

  // src/plus/family.js
  var ALL_TYPES = [
    // [key, label, emoji, group, apps, trackers, papers [cat,name], checklists {name: items}, tip]
    [
      "baby",
      "New baby",
      "\u{1F476}",
      "fam",
      ["track", "health", "supplies", "helpers", "grow", "papers"],
      ["baby"],
      [["Birth, marriage and family", "Birth certificate"], ["IDs and passports", "Social Security card"], ["Medical", "Immunization records"]],
      { "New baby to-dos": ["Choose a pediatrician", "Add baby to health insurance (there\u2019s usually a short deadline)", "Order the birth certificate", "Get the Social Security card", "Update beneficiaries and your will", "Install and check the car seat"] },
      "The baby log answers \u201Cwhen did she last eat?\u201D at 3am and says whose turn it is tonight. Supplies warns before diapers run out, and Helpers makes a meal-train link for friends."
    ],
    ["young", "Young kids", "\u{1F9F8}", "fam", ["school", "track", "grow", "gifts", "people", "chores", "health"], ["sick"], [["Medical", "Immunization records"]], {}, "Sick log for fevers and medicine times, School for forms, Growing Up for sizes and keepsakes, People for sitters and who can pick up."],
    ["teens", "Teens", "\u{1F3A7}", "fam", ["teen", "school", "track", "cars"], ["driving"], [["IDs and passports", "Driver\u2019s license"]], {}, "Agreements for curfew and phones, first jobs and paychecks, scholarships, driving hours and college deadlines."],
    ["blended", "Co-parenting or blended family", "\u{1F3E1}", "fam", ["coparent", "school", "people", "papers", "vault"], [], [["Legal", "Custody order"]], {}, "One custody calendar, which house things are at, who\u2019s allowed to do what, shared costs and a court-ready record. The Private Vault keeps anything sensitive on your phone only."],
    [
      "special",
      "Special needs or disability",
      "\u{1F9E9}",
      "fam",
      ["track", "school", "health", "supplies", "people", "papers"],
      ["therapy"],
      [["Kids and school", "IEP or 504 plan"], ["Medical", "Medication list"]],
      { "Before the IEP meeting": ["Write down concerns and wins since last time", "Bring the latest evaluations and reports", "List what\u2019s working at home", "Questions to ask", "Ask for a draft before the meeting"] },
      "Therapy and behavior logs, IEP goals and meetings, medicines, refills and insurance approvals, supply reorders, every specialist in People, and an \u201Call about me\u201D in Family Health."
    ],
    [
      "sandwich",
      "Caring for a parent",
      "\u{1F932}",
      "fam",
      ["care", "papers", "health", "people", "track"],
      ["calls"],
      [["Legal", "Power of attorney"], ["Legal", "Health care directive"], ["Medical", "Medicare card"]],
      { "Talk with Mom and Dad about": ["Where their important papers are", "Their doctors and medicines", "Their insurance and Medicare plan", "Power of attorney and health care wishes", "Who to call in an emergency", "How their bills get paid"] },
      "Mom & Dad Care for their medicines and appointments, a calls log for insurance and Medicare, and their papers in one place."
    ],
    [
      "grandkids",
      "Grandparents raising grandkids",
      "\u{1F475}",
      "fam",
      ["papers", "school", "people", "health", "track"],
      ["calls"],
      [["Legal", "Guardianship papers"], ["Birth, marriage and family", "Birth certificate"], ["Medical", "Immunization records"]],
      { "Getting set up": ["Guardianship or caregiver authorization", "Enroll in school", "Add to health insurance or Medicaid", "Medical consent form for the school and doctor", "Check what benefits and support you qualify for"] },
      "Keep guardianship papers, school and doctor consent and benefit calls organized."
    ],
    [
      "foster",
      "Foster or adoptive family",
      "\u{1F49B}",
      "fam",
      ["papers", "people", "track", "school", "health"],
      ["visits", "calls"],
      [["Legal", "Placement agreement"], ["Medical", "Medicaid card"]],
      { "New placement": ["Placement agreement and Medicaid card", "Caseworker\u2019s name and number", "Schedule the required doctor visit", "Enroll in school or daycare", "Clothes and supplies", "Write down court and visit dates"] },
      "Visit and call logs, court dates on the calendar and every required paper tracked."
    ],
    [
      "military",
      "Military family",
      "\u{1F396}\uFE0F",
      "fam",
      ["count", "people", "papers", "checklists", "accounts"],
      ["calls"],
      [["Military", "Military ID"], ["Legal", "Power of attorney"], ["Military", "Family care plan"]],
      { "Before deployment": ["Power of attorney", "Family care plan", "Update your will and beneficiaries", "Set bills to pay automatically", "Share important contacts with family"], "Moving (PCS)": ["Copies of orders", "Schedule movers and take photos of everything", "Hand-carry important papers", "Transfer school and medical records", "Update your address everywhere"] },
      "A homecoming countdown, base contacts with their local time, POA and orders in Papers, and checklists for deployment and moves."
    ],
    [
      "single",
      "Single parent",
      "\u{1F4AA}",
      "fam",
      ["people", "papers", "helpers", "chores", "subs"],
      ["sick"],
      [["Legal", "Will"]],
      { "Backup plan": ["Two people who can pick up the kids", "Backup childcare for sick days", "Emergency contacts at school", "Who has a spare key", "Will and guardian named"] },
      "Your backup people in one place, the emergency binder, a helpers link when you need a hand, and chores so everyone pitches in."
    ],
    ["chronic", "Chronic illness in the family", "\u{1FA7A}", "fam", ["health", "track", "supplies", "people", "papers"], ["days", "calls"], [["Medical", "Medication list"], ["Insurance", "Health insurance card"]], {}, "Medicines with refill reminders, insurance approvals before they run out, good and bad days, supplies, and every specialist in People."],
    [
      "homeschool",
      "Homeschooling",
      "\u{1F4DA}",
      "fam",
      ["track", "teacher", "school", "chores"],
      ["homeschool"],
      [],
      { "Homeschool year setup": ["Check your state\u2019s homeschool requirements", "Choose curriculum", "Set your school calendar", "Plan how you\u2019ll keep a portfolio"] },
      "Lesson plans in the Teacher Planner, hours by subject, school days, field trips and work-sample photos for a portfolio."
    ],
    ["multigen", "Several generations at home", "\u{1F3D8}\uFE0F", "fam", ["track", "accounts", "chores", "care", "papers"], ["contrib"], [], {}, "Who contributed what toward rent and bills, shared and separate money, chores for everyone, and care for the grandparents."],
    ["empty", "Empty nest or retired", "\u{1F305}", "fam", ["papers", "trips", "invest", "upkeep", "checklists"], [], [["Legal", "Will"], ["Medical", "Medicare card"], ["Benefits", "Social Security statement"]], {}, "The emergency binder, Medicare and Social Security papers, trips, investments, the house and a downsizing checklist."],
    ["couple", "Couple, no kids yet", "\u{1F491}", "fam", ["checklists", "count", "accounts", "upkeep", "trips", "pets"], [], [], {}, "Planning checklists for house hunting, the wedding or a baby, countdowns, your money together, and pets."],
    [
      "rural",
      "Farm, rural home or home business",
      "\u{1F69C}",
      "fam",
      ["track", "upkeep", "cars", "supplies", "pets"],
      ["biz"],
      [["Home and vehicles", "House deed"]],
      { "Emergency kit": ["Water for 3 days", "Food that keeps", "Flashlights and batteries", "First aid kit", "Medicines", "Copies of IDs and insurance"] },
      "Business mileage and receipts kept separate, House Book for wells, septic and equipment, feed and supplies, and make-your-own trackers for animals."
    ],
    [
      "movers",
      "We move a lot",
      "\u{1F4E6}",
      "fam",
      ["checklists", "papers", "people", "school"],
      ["calls"],
      [],
      { "Moving checklist": ["Forward your mail", "Update address: bank, insurance, employer, DMV, voter registration", "Set up and cancel utilities", "Transfer school records", "Find new doctors, dentist and vet", "Change subscriptions and deliveries"] },
      "Moving and new-town checklists, papers ready to go, and People for the new doctors and schools."
    ],
    [
      "student",
      "Student",
      "\u{1F392}",
      "me",
      ["student", "track", "journal"],
      [],
      [],
      { "Start of the semester": ["Get every syllabus", "Add every test date", "Buy or rent books", "Find your study spots", "Save professors\u2019 office hours"] },
      "Classes, assignments, tests, GPA and a study timer."
    ],
    [
      "teacher",
      "Teacher",
      "\u{1F34E}",
      "me",
      ["teacher", "track", "journal"],
      [],
      [],
      { "Back to school": ["Classroom set up", "Supply list sent home", "Welcome letter to parents", "Seating charts", "Sub plans folder ready"] },
      "Lesson plans by week, grading to-dos, a parent contact log and what you spend on your classroom."
    ],
    ["fitness", "Gym and fitness", "\u{1F3CB}\uFE0F", "me", ["track", "journal"], ["lifts", "body"], [], {}, "Lifts with personal records, weigh-ins and progress photos, plus the Fitness section for food and macros."],
    ["landlord", "Landlord", "\u{1F511}", "me", ["rentals", "upkeep", "accounts"], ["calls"], [["Home and vehicles", "Lease"]], {}, "Rent, leases, repairs and a tax summary for each property."],
    ["homeowner", "Homeowner", "\u{1F3E0}", "me", ["upkeep", "mortgage", "accounts", "subs"], [], [["Home and vehicles", "House deed"], ["Insurance", "Home or renters insurance"]], {}, "House Book for everything you bought, fixed and renovated."]
  ];
  var TYPES2 = ALL_TYPES.filter((t) => LAUNCH.familyTypes.includes(t[0]));
  var T = (k) => TYPES2.find((t) => t[0] === k);
  var profile = () => PX().profile || null;
  function recommended() {
    const p = profile();
    if (!p) return [];
    const out = [];
    for (const k of p.types || []) for (const a of (T(k) || [])[4] || []) if (!out.includes(a) && (PACKS.some((x) => x.k === a) || FREE_APPS.includes(a) || ["mortgage", "gifts"].includes(a))) out.push(a);
    return out;
  }
  function apply(types) {
    const p = PX(), s2 = S2();
    const prev = new Set(p.profile && p.profile.seeded || []);
    const added = [];
    for (const k of types) {
      if (prev.has(k)) continue;
      const t = T(k);
      if (!t) continue;
      for (const tpl of t[5]) if (!P5().trackers.some((x) => x.tpl === tpl)) {
        addTracker(tpl);
        added.push(TPL[tpl].name + " tracker");
      }
      for (const [c, n2] of t[6]) addPaper(c, n2);
      for (const [name, items] of Object.entries(t[7] || {})) {
        s2.lists = s2.lists || [];
        if (!s2.lists.some((l) => l.name === name)) {
          s2.lists.push({ id: uid(), name, items: items.map((text) => ({ id: uid(), text, done: false })) });
          added.push("\u201C" + name + "\u201D checklist");
        }
      }
      if (k === "fitness") {
        const E = H().ecoCfg();
        E.hidden = E.hidden.filter((x) => x !== "fit");
      }
      prev.add(k);
    }
    p.profile = { types, seeded: [...prev], at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) };
    return added;
  }
  function profileSheet() {
    const sel = new Set((profile() || {}).types || []);
    const chip = (t) => `<button class="pxpick" aria-pressed="${sel.has(t[0])}" data-act="pxFamPick" data-id="${t[0]}"><span aria-hidden="true">${t[2]}</span> ${esc(t[1])}</button>`;
    sheet(`<h2>Who\u2019s using this?</h2><p class="sub" style="margin:4px 0 12px">Pick everything that fits \u2014 most homes are a mix. We\u2019ll put the right apps first and set up trackers, papers and checklists for you. Change it any time in Settings.</p>
    <h3 class="pxgh">Our family</h3><div class="pxpicks">${TYPES2.filter((t) => t[3] === "fam").map(chip).join("")}</div>
    <h3 class="pxgh">Me</h3><div class="pxpicks">${TYPES2.filter((t) => t[3] === "me").map(chip).join("")}</div>
    <button class="btn pri" style="margin-top:16px;width:100%" data-act="pxFamSave">Set it up for us</button>`, "Who\u2019s using this", "Close");
  }
  function forYouSheet(added) {
    const p = profile();
    if (!p) return profileSheet();
    sheet(`<h2>Set up for you</h2>${added && added.length ? `<p class="note">Added: ${added.map(esc).join(", ")}.</p>` : ""}
    ${(p.types || []).map((k) => {
      const t = T(k);
      if (!t) return "";
      return `<div class="card"><h3>${t[2]} ${esc(t[1])}</h3><p class="sub" style="margin:4px 0 8px">${esc(t[8])}</p><div class="row pxchips">${t[4].filter((a) => PACKS.some((x) => x.k === a) || FREE_APPS.includes(a) || a === "mortgage" || a === "gifts").map((a) => `<button class="btn sm ${canUse(a) ? "pri" : ""}" data-act="${canUse(a) ? "pxOpenApp" : "pxStoreItem"}" data-id="${a}">${esc(H().modName(a))}${canUse(a) ? "" : " \uFF0B"}</button>`).join("")}</div></div>`;
    }).join("")}
    <div class="row" style="margin-top:12px"><button class="btn" data-act="pxFamily">Change who\u2019s using this</button><button class="btn" data-act="tab" data-id="apps">Go to Apps</button></div>`, "Set up for you");
  }
  var picks = null;
  function registerFamily() {
    act("pxFamily", () => {
      picks = new Set((profile() || {}).types || []);
      profileSheet();
    });
    act("pxFamPick", (k) => {
      picks = picks || new Set((profile() || {}).types || []);
      if (picks.has(k)) picks.delete(k);
      else picks.add(k);
      const b = document.querySelector(`[data-act="pxFamPick"][data-id="${k}"]`);
      if (b) b.setAttribute("aria-pressed", picks.has(k));
    });
    act("pxFamSave", () => {
      const types = [...picks || []];
      if (!types.length) return toast("Pick at least one");
      const added = apply(types);
      PX().setup.family = 1;
      commit();
      forYouSheet(added);
    });
    act("pxForYou", () => forYouSheet());
  }

  // src/plus/people.js
  var K8 = "people";
  var P10 = () => {
    const p = PX();
    p.contacts = Array.isArray(p.contacts) ? p.contacts : [];
    return p;
  };
  var GROUPS = ["Emergency and pickup", "Backup childcare and sitters", "Doctors and specialists", "School and coaches", "Caseworkers and agencies", "Military and base", "Support network", "Family and friends", "Home and services", "Work", "Other"];
  var ZONES = [["", "Same as mine"], ["America/New_York", "US Eastern"], ["America/Chicago", "US Central"], ["America/Denver", "US Mountain"], ["America/Phoenix", "Arizona"], ["America/Los_Angeles", "US Pacific"], ["America/Anchorage", "Alaska"], ["Pacific/Honolulu", "Hawaii"], ["Pacific/Guam", "Guam"], ["Asia/Tokyo", "Japan"], ["Asia/Seoul", "Korea"], ["Europe/Berlin", "Germany"], ["Europe/Rome", "Italy"], ["Europe/London", "UK"], ["Asia/Qatar", "Qatar"], ["Asia/Kuwait", "Kuwait"], ["Asia/Bahrain", "Bahrain"], ["Asia/Kolkata", "India"], ["Asia/Manila", "Philippines"], ["Australia/Sydney", "Australia (Sydney)"], ["America/Mexico_City", "Mexico City"]];
  var q2 = "";
  function localTime(tz) {
    try {
      const now = /* @__PURE__ */ new Date();
      const s2 = now.toLocaleTimeString([], { timeZone: tz, hour: "numeric", minute: "2-digit" });
      const h = +now.toLocaleString("en-US", { timeZone: tz, hour: "numeric", hour12: false }) % 24;
      return { s: s2, late: h >= 22 || h < 7 };
    } catch (e) {
      return null;
    }
  }
  var tel = (n2) => String(n2 || "").replace(/[^\d+]/g, "");
  function vPeople() {
    if (!canUse(K8)) return locked5(K8);
    const p = P10();
    const L2 = p.contacts.filter((c) => !q2 || (c.name + " " + (c.role || "") + " " + (c.notes || "")).toLowerCase().includes(q2.toLowerCase()));
    const by = {};
    for (const c of L2) (by[c.group || "Other"] = by[c.group || "Other"] || []).push(c);
    const pick = p.contacts.filter((c) => c.pickup);
    return `${trialNote5(K8)}<section class="sec"><div class="sh"><h2>People</h2><button class="btn sm pri" data-act="pxPerson">+ Person</button></div>
    ${p.contacts.length > 6 ? `<input class="pxsearch" placeholder="Search people" value="${esc(q2)}" data-pxsearch="1" aria-label="Search people">` : ""}
    ${pick.length ? `<p class="note">Allowed to pick up the kids: ${pick.map((c) => esc(c.name)).join(", ")}</p>` : ""}
    ${p.contacts.length ? GROUPS.filter((g) => by[g]).map((g) => `<h3 class="pxgh">${esc(g)}</h3><div class="list">${by[g].sort((a, b) => a.name.localeCompare(b.name)).map((c) => {
      const lt = c.tz && localTime(c.tz);
      return `<div class="item"><button class="grow pxlink" data-act="pxPerson" data-id="${c.id}"><b>${esc(c.name)}</b>${c.pickup ? ' <span class="tag ok">pickup</span>' : ""}<span class="sub" style="display:block">${[c.role, c.forWho && "for " + (memberName(c.forWho) || c.forWho)].filter(Boolean).map(esc).join(" \xB7 ")}${lt ? ` \xB7 their time <b style="${lt.late ? "color:var(--coral)" : ""}">${esc(lt.s)}</b>${lt.late ? " (late there \u2014 maybe text)" : ""}` : ""}</span></button>${c.phone ? `<a class="btn sm" href="tel:${esc(tel(c.phone))}" aria-label="Call ${esc(c.name)}">Call</a><a class="btn sm" href="sms:${esc(tel(c.phone))}" aria-label="Text ${esc(c.name)}">Text</a>` : ""}</div>`;
    }).join("")}</div>`).join("") : '<p class="empty">Teachers, doctors and specialists, caseworkers, sitters, the people allowed to pick up your kids, base contacts, your support network \u2014 one tap to call or text.</p>'}</section>`;
  }
  function personEdit(id2) {
    const p = P10();
    const c = p.contacts.find((x) => x.id === id2) || { group: "Family and friends" };
    H().openForm({
      title: id2 ? c.name : "Add a person",
      fields: [
        { k: "name", label: "Name", value: c.name, req: 1 },
        { k: "group", label: "Group", type: "select", value: c.group, options: GROUPS.map((g) => [g, g]) },
        { k: "role", label: "Who they are", value: c.role, ph: "Speech therapist, caseworker, neighbor" },
        { k: "forWho", label: "For", type: "select", value: c.forWho || "", options: [["", "The whole family"], ...PX().members.map((m) => [m.id, m.name])] },
        { k: "phone", label: "Phone", type: "tel", value: c.phone },
        { k: "email", label: "Email", type: "email", value: c.email },
        { k: "where", label: "Office or address", value: c.where },
        { k: "tz", label: "Their time zone", type: "select", value: c.tz || "", options: ZONES },
        { k: "pickup", label: "Allowed to pick up the kids", type: "check", value: !!c.pickup },
        { k: "notes", label: "Notes", type: "textarea", value: c.notes || "", ph: "Best time to reach, office hours, what they help with" }
      ],
      onSave: (v) => {
        if (id2) Object.assign(c, v);
        else p.contacts.push({ id: uid(), ...v });
      },
      onDelete: id2 ? () => {
        p.contacts = p.contacts.filter((x) => x.id !== id2);
      } : null
    });
  }
  function registerPeople() {
    const H0 = H();
    H0.ICONSET.users = H0.ICONSET.users || "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M16 11a3 3 0 1 0 0-6M18 15c2 .5 3 2 3 5";
    if (!H0.MODX.some((m) => m.k === K8)) H0.MODX.push({ k: K8, name: "People", icon: "users", view: vPeople, title: "People", on: false });
    act("pxPerson", (id2) => personEdit(id2));
    document.addEventListener("input", (e) => {
      if (e.target && e.target.dataset && e.target.dataset.pxsearch) {
        q2 = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const el2 = document.querySelector("[data-pxsearch]");
        if (el2) {
          el2.focus();
          el2.setSelectionRange(pos, pos);
        }
      }
    });
  }

  // src/plus/grow.js
  var K9 = "grow";
  var P11 = () => {
    const p = PX();
    p.sizes = p.sizes || {};
    p.keeps = Array.isArray(p.keeps) ? p.keeps : [];
    return p;
  };
  var kids3 = () => PX().members.filter((m) => m.role === "kid");
  var SIZES = [["shirt", "Shirts"], ["pants", "Pants"], ["dress", "Dresses"], ["pj", "Pajamas"], ["coat", "Coat"], ["under", "Underwear"], ["socks", "Socks"], ["shoes", "Shoes"], ["boots", "Boots"], ["hat", "Hat or gloves"], ["height", "Height"], ["weight", "Weight"]];
  var KINDS3 = ["Artwork", "First", "Funny thing they said", "Milestone", "School work", "Award", "Other"];
  var days7 = (d) => Math.round((d - today()) / 864e5);
  var thumbs2 = (ids) => (ids || []).length ? `<div class="pxthumbs">${ids.slice(0, 6).map((id2) => `<button class="pxthumb" data-act="viewImg" data-id="${esc(id2)}" aria-label="View photo"><img src="${window.BLOBU || ""}${esc(id2)}" alt="" loading="lazy"></button>`).join("")}</div>` : "";
  var kidLine = (id2) => {
    const p = P11(), s2 = p.sizes[id2] || {}, n2 = p.keeps.filter((x) => x.kid === id2).length;
    return [s2.shirt && "shirt " + s2.shirt, s2.shoes && "shoes " + s2.shoes, n2 && n2 + " keepsake" + (n2 > 1 ? "s" : "")].filter(Boolean).join(" \xB7 ") || "Sizes and keepsakes";
  };
  function vGrow() {
    if (!canUse(K9)) return locked5(K9);
    const p = P11(), K0 = kids3();
    if (!K0.length) return trialNote5(K9) + `<div class="card"><p>Add your kids first (Settings \u2192 People in your home, and list which names are kids).</p><button class="btn sm pri" data-act="pxSetMembers">Add people</button></div>`;
    if (K0.length > 1 && !K0.some((k) => k.id === H().ui.growKid)) return trialNote5(K9) + `<section class="sec"><h2>Pick a child</h2></section>` + tiles(K0.map((k) => ["growKid=" + k.id, k.name, kidLine(k.id)]));
    const kid = K0.find((k) => k.id === H().ui.growKid) || K0[0];
    const s2 = p.sizes[kid.id] || {};
    const old = s2.updated && days7(parseD(s2.updated)) < -120;
    const ks = p.keeps.filter((x) => x.kid === kid.id).sort((a, b) => b.date.localeCompare(a.date));
    return `${trialNote5(K9)}
    <section class="sec"><div class="sh"><h2>${esc(kid.name)}\u2019s sizes</h2><div class="row"><button class="btn sm" data-act="pxSizes" data-id="${kid.id}">Update</button>${Object.keys(s2).length > 1 ? `<button class="btn sm" data-act="pxSizesShare" data-id="${kid.id}">Share</button>` : ""}</div></div>
    ${SIZES.some(([k]) => s2[k]) ? `<div class="pxsizes">${SIZES.filter(([k]) => s2[k]).map(([k, l]) => `<div><span class="sub">${l}</span><b>${esc(s2[k])}</b></div>`).join("")}</div><p class="sub" style="margin-top:6px">${old ? '<b style="color:var(--coral)">Updated over 4 months ago \u2014 kids grow fast!</b>' : s2.updated ? "Updated " + fmtD(parseD(s2.updated)) : ""}</p>` : '<p class="empty">Shirt, pants, shoe and coat sizes \u2014 handy when you\u2019re shopping, and easy to send to grandparents.</p>'}</section>
    <section class="sec"><div class="sh"><h2>Keepsakes</h2><button class="btn sm pri" data-act="pxKeep" data-id="${kid.id}|">+ Keepsake</button></div>
    ${ks.length ? ks.map((x) => `<div class="card pxkeep"><div class="sh"><span class="tag">${esc(x.kind)}</span><span class="sub">${fmtD(parseD(x.date))} ${x.date.slice(0, 4)}</span></div>${x.text ? `<p class="${x.kind === "Funny thing they said" ? "pxquote" : ""}">${esc(x.text)}</p>` : ""}${thumbs2(x.photos)}<button class="btn link sm" data-act="pxKeep" data-id="${kid.id}|${x.id}">Edit</button></div>`).join("") : '<p class="empty">Snap the artwork, write down the first words and the funny things they say. Keep the memory \u2014 let the paper go.</p>'}</section>`;
  }
  function sizesEdit(kid) {
    const p = P11();
    const s2 = p.sizes[kid] = p.sizes[kid] || {};
    H().openForm({ title: "Sizes", fields: SIZES.map(([k, l]) => ({ k, label: l, value: s2[k] || "", ph: { shirt: "6/7", shoes: "13 little kid", height: "4 ft 2 in" }[k] || "" })), onSave: (v) => {
      Object.assign(s2, v, { updated: dstr(today()) });
    } });
  }
  async function shareSizes(kid) {
    const s2 = P11().sizes[kid] || {};
    const k = kids3().find((x) => x.id === kid) || { name: "" };
    const text = `${k.name}\u2019s sizes (${fmtD(today())}):
` + SIZES.filter(([x]) => s2[x]).map(([x, l]) => `${l}: ${s2[x]}`).join("\n");
    try {
      await Share.share({ title: k.name + "\u2019s sizes", text });
    } catch (e) {
      try {
        await navigator.clipboard.writeText(text);
        toast("Copied \u2014 paste it in a text");
      } catch (x) {
        toast("Couldn\u2019t share");
      }
    }
  }
  function keepEdit(v0) {
    const [kid, id2] = v0.split("|");
    const p = P11();
    const x = p.keeps.find((k) => k.id === id2) || { kid, date: dstr(today()), kind: "Artwork" };
    H().openForm({
      title: id2 ? "Keepsake" : "Add a keepsake",
      fields: [{ k: "kind", label: "Kind", type: "select", value: x.kind, options: KINDS3.map((k) => [k, k]) }, { k: "date", label: "Date", type: "date", value: x.date }, { k: "text", label: "What happened or what they said", type: "textarea", value: x.text || "" }, { k: "photos", label: "Photos", type: "photos", value: x.photos || [] }],
      check: (v) => !v.text && !(v.photos || []).length && !(x.photos || []).length ? "" : "",
      onSave: (v) => {
        if (id2) Object.assign(x, v);
        else p.keeps.push({ id: uid(), kid, ...v });
      },
      onDelete: id2 ? () => {
        p.keeps = p.keeps.filter((k) => k.id !== id2);
      } : null
    });
  }
  function registerGrow() {
    const H0 = H();
    H0.ICONSET.sprout = H0.ICONSET.sprout || "M12 21v-9M12 12C12 7 8 5 4 5c0 4 3 7 8 7zM12 10c0-4 3-6 8-6 0 4-3 6-8 6";
    if (!H0.MODX.some((m) => m.k === K9)) H0.MODX.push({ k: K9, name: "Growing Up", icon: "sprout", view: vGrow, title: "Growing Up", on: false });
    act("pxGrowKid", (id2) => {
      H().ui.growKid = id2;
      render();
    });
    act("pxSizes", (id2) => sizesEdit(id2));
    act("pxSizesShare", (id2) => shareSizes(id2));
    act("pxKeep", (v) => keepEdit(v));
    addAheadSource(() => canUse(K9) ? kids3().filter((k) => {
      const s2 = P11().sizes[k.id];
      return s2 && s2.updated && days7(parseD(s2.updated)) < -120;
    }).map((k) => ({ key: "size|" + k.id + "|" + P11().sizes[k.id].updated, when: today(), title: `Check ${k.name}\u2019s sizes`, why: "It\u2019s been 4 months \u2014 before the next shopping trip", act: "tab", id: K9, prio: 3 })) : []);
  }

  // src/plus/teen.js
  var K10 = "teen";
  var P12 = () => {
    const p = PX();
    for (const k of ["agree", "jobs", "pay", "schol"]) p[k] = Array.isArray(p[k]) ? p[k] : [];
    return p;
  };
  var kids4 = () => PX().members.filter((m) => m.role === "kid");
  var days8 = (d) => Math.round((d - today()) / 864e5);
  var AGREE = { Curfew: "School nights: home by __. Weekends: home by __. Text if you\u2019ll be late \u2014 before, not after.", "Phone and screens": "Phones charge outside bedrooms at night. No phones at dinner. We can see location while you\u2019re out.", Driving: "No more than __ friends in the car. No phone while driving \u2014 ever. You pay for gas from your job.", "Going out": "Tell us where, with who and when you\u2019ll be back. Call any time for a no-questions-asked ride home.", "Location sharing": "Location stays on when you\u2019re out. We won\u2019t check it without a reason, and we\u2019ll tell you when we do." };
  var kidLine2 = (id2) => {
    const p = P12();
    const a = p.agree.filter((x) => x.kid === id2).length, j = p.jobs.filter((x) => x.kid === id2).length, s2 = p.schol.filter((x) => x.kid === id2).length;
    return [a && a + " agreement" + (a > 1 ? "s" : ""), j && j + " job" + (j > 1 ? "s" : ""), s2 && s2 + " scholarship" + (s2 > 1 ? "s" : "")].filter(Boolean).join(" \xB7 ") || "Agreements, jobs and scholarships";
  };
  function vTeen() {
    if (!canUse(K10)) return locked5(K10);
    const p = P12(), K0 = kids4();
    if (!K0.length) return trialNote5(K10) + `<div class="card"><p>Add your kids first (Settings \u2192 People in your home).</p><button class="btn sm pri" data-act="pxSetMembers">Add people</button></div>`;
    if (K0.length > 1 && !K0.some((k) => k.id === H().ui.teenKid)) return trialNote5(K10) + `<section class="sec"><h2>Pick a child</h2></section>` + tiles(K0.map((k) => ["teenKid=" + k.id, k.name, kidLine2(k.id)]));
    const kid = K0.find((k) => k.id === H().ui.teenKid) || K0[0];
    const ag = p.agree.filter((a) => a.kid === kid.id), jobs = p.jobs.filter((j) => j.kid === kid.id), pays = p.pay.filter((x) => x.kid === kid.id).sort((a, b) => b.date.localeCompare(a.date)), sch = p.schol.filter((s2) => s2.kid === kid.id).sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));
    const y = String(today().getFullYear()), earned2 = pays.filter((x) => x.date.startsWith(y)).reduce((s2, x) => s2 + num(x.amt), 0), saved = pays.reduce((s2, x) => s2 + num(x.saved), 0), goal = num((p.teenGoal || {})[kid.id + "_amt"]);
    return `${trialNote5(K10)}
    <section class="sec"><div class="sh"><h2>Agreements</h2><button class="btn sm pri" data-act="pxAgree" data-id="${kid.id}|">+ Agreement</button></div>
    ${ag.length ? ag.map((a) => `<div class="card"><div class="sh"><h3>${esc(a.title)}</h3><button class="btn sm" data-act="pxAgree" data-id="${kid.id}|${a.id}">Edit</button></div><p class="pre">${esc(a.text)}</p><p class="sub" style="margin-top:6px">${a.agreed ? "Agreed " + fmtD(parseD(a.agreed)) + " " + a.agreed.slice(0, 4) : "<b>Not agreed yet</b>"}${a.review ? " \xB7 revisit " + fmtD(parseD(a.review)) : ""}</p></div>`).join("") : `<p class="empty">Write down what you agreed \u2014 curfew, phones, driving, going out, location sharing \u2014 so nobody has to remember who said what.</p><div class="row pxchips">${Object.keys(AGREE).map((t) => `<button class="btn sm" data-act="pxAgreeQuick" data-id="${kid.id}|${esc(t)}">+ ${esc(t)}</button>`).join("")}</div>`}</section>
    <section class="sec"><div class="sh"><h2>Jobs and paychecks</h2><div class="row"><button class="btn sm" data-act="pxJob" data-id="${kid.id}|">+ Job</button>${jobs.length ? `<button class="btn sm pri" data-act="pxPay" data-id="${kid.id}">+ Paycheck</button>` : ""}</div></div>
    ${jobs.length ? `<div class="figs pxfigs"><div class="fig"><span class="l">Earned in ${y}</span><span class="n num">${money(earned2)}</span></div><div class="fig"><span class="l">Saved</span><span class="n num">${money(saved)}</span></div>${goal ? `<div class="fig"><span class="l">Goal: ${esc((p.teenGoal || {})[kid.id + "_for"] || "savings")}</span><span class="n num">${Math.min(100, Math.round(saved / goal * 100))}%</span></div>` : ""}</div>
      <div class="list" style="margin-top:10px">${jobs.map((j) => `<button class="item" data-act="pxJob" data-id="${kid.id}|${j.id}"><span class="grow"><b>${esc(j.name)}</b><span class="sub" style="display:block">${[j.rate && money(j.rate) + "/hr", j.boss, j.started && "since " + fmtD(parseD(j.started))].filter(Boolean).map(esc).join(" \xB7 ")}</span></span></button>`).join("")}</div>
      ${pays.length ? `<details class="pxhelp"><summary>Paychecks (${pays.length})</summary>${pays.slice(0, 30).map((x) => `<p>${fmtD(parseD(x.date))} \xB7 ${money(x.amt)}${x.hours ? " \xB7 " + esc(x.hours) + " hr" : ""}${num(x.saved) ? " \xB7 saved " + money(x.saved) : ""}</p>`).join("")}</details>` : ""}
      <button class="btn link sm" data-act="pxTeenGoal" data-id="${kid.id}">${goal ? "Change savings goal" : "Set a savings goal"}</button>` : '<p class="empty">First jobs, hours, paychecks and how much they\u2019re saving toward a car, college or a trip.</p>'}</section>
    <section class="sec"><div class="sh"><h2>Scholarships</h2><button class="btn sm" data-act="pxSchol" data-id="${kid.id}|">+ Scholarship</button></div>
    ${sch.length ? `<div class="list">${sch.map((s2) => `<button class="item" data-act="pxSchol" data-id="${kid.id}|${s2.id}"><span class="grow"><b>${esc(s2.name)}</b><span class="sub" style="display:block">${[num(s2.amt) && money(s2.amt), s2.needs].filter(Boolean).map(esc).join(" \xB7 ")}</span></span>${s2.due ? `<span class="when ${days8(parseD(s2.due)) <= 7 && !/Submitted|Won|Not/.test(s2.status) ? "due" : ""}">${fmtD(parseD(s2.due))}</span>` : ""}<span class="tag ${s2.status === "Won" ? "ok" : ""}">${esc(s2.status)}</span></button>`).join("")}</div>` : '<p class="empty">Name, amount, deadline, what they need (essay, letters, transcript) and where each one stands.</p>'}</section>`;
  }
  function agreeEdit(v0, preset) {
    const [kid, id2] = v0.split("|");
    const p = P12();
    const a = p.agree.find((x) => x.id === id2) || { kid, title: preset || "", text: AGREE[preset] || "" };
    H().openForm({
      title: id2 ? a.title : "Agreement",
      fields: [{ k: "title", label: "About", value: a.title, req: 1 }, { k: "text", label: "What we agreed", type: "textarea", value: a.text, req: 1 }, { k: "agreed", label: "Agreed on", type: "date", value: a.agreed }, { k: "review", label: "Revisit on", type: "date", value: a.review || dstr(addDays(today(), 180)) }],
      onSave: (v) => {
        if (id2) Object.assign(a, v);
        else p.agree.push({ id: uid(), kid, ...v });
      },
      onDelete: id2 ? () => {
        p.agree = p.agree.filter((x) => x.id !== id2);
      } : null
    });
  }
  function registerTeen() {
    const H0 = H();
    H0.ICONSET.bolt = H0.ICONSET.bolt || "M13 2L4 14h7l-1 8 9-12h-7z";
    if (!H0.MODX.some((m) => m.k === K10)) H0.MODX.push({ k: K10, name: "Teens", icon: "bolt", view: vTeen, title: "Teens", on: false });
    act("pxTeenKid", (id2) => {
      H().ui.teenKid = id2;
      render();
    });
    act("pxAgree", (v) => agreeEdit(v));
    act("pxAgreeQuick", (v) => {
      const [kid, t] = v.split("|");
      agreeEdit(kid + "|", t);
    });
    act("pxJob", (v) => {
      const [kid, id2] = v.split("|");
      const p = P12();
      const j = p.jobs.find((x) => x.id === id2) || { kid };
      H().openForm({ title: id2 ? j.name : "Add a job", fields: [{ k: "name", label: "Where", value: j.name, req: 1, ph: "Chick-fil-A, babysitting, lifeguard" }, { k: "rate", label: "Pay per hour ($)", type: "number", value: j.rate }, { k: "boss", label: "Manager and phone", value: j.boss }, { k: "started", label: "Started", type: "date", value: j.started }, { k: "notes", label: "Schedule and notes", value: j.notes }], onSave: (x) => {
        if (id2) Object.assign(j, x);
        else p.jobs.push({ id: uid(), kid, ...x });
      }, onDelete: id2 ? () => {
        p.jobs = p.jobs.filter((x) => x.id !== id2);
      } : null });
    });
    act("pxPay", (kid) => {
      const p = P12();
      H().openForm({ title: "Paycheck", fields: [{ k: "date", label: "Date", type: "date", value: dstr(today()), req: 1 }, { k: "amt", label: "Take-home pay ($)", type: "number", req: 1 }, { k: "hours", label: "Hours worked", type: "number" }, { k: "saved", label: "How much went to savings ($)", type: "number" }], onSave: (v) => p.pay.push({ id: uid(), kid, ...v, amt: num(v.amt), saved: num(v.saved) }) });
    });
    act("pxTeenGoal", (kid) => {
      const p = P12();
      p.teenGoal = p.teenGoal || {};
      const g = p.teenGoal;
      H().openForm({ title: "Savings goal", fields: [{ k: "for", label: "Saving for", value: g[kid + "_for"] || "", ph: "First car" }, { k: "amt", label: "Goal ($)", type: "number", value: g[kid + "_amt"] || "" }], onSave: (v) => {
        g[kid + "_for"] = v.for;
        g[kid + "_amt"] = num(v.amt);
      } });
    });
    act("pxSchol", (v) => {
      const [kid, id2] = v.split("|");
      const p = P12();
      const s2 = p.schol.find((x) => x.id === id2) || { kid, status: "Researching" };
      H().openForm({ title: id2 ? s2.name : "Add a scholarship", fields: [{ k: "name", label: "Scholarship", value: s2.name, req: 1 }, { k: "amt", label: "Amount ($)", type: "number", value: s2.amt }, { k: "due", label: "Deadline", type: "date", value: s2.due }, { k: "needs", label: "What it needs", value: s2.needs, ph: "Essay, 2 letters, transcript" }, { k: "status", label: "Status", type: "select", value: s2.status, options: ["Researching", "Working on it", "Submitted", "Won", "Not this time"].map((x) => [x, x]) }, { k: "link", label: "Link", type: "url", value: s2.link }], onSave: (x) => {
        if (id2) Object.assign(s2, x);
        else p.schol.push({ id: uid(), kid, ...x });
      }, onDelete: id2 ? () => {
        p.schol = p.schol.filter((x) => x.id !== id2);
      } : null });
    });
    addAheadSource(() => {
      if (!canUse(K10)) return [];
      const p = P12(), out = [], nm = (id2) => (kids4().find((k) => k.id === id2) || {}).name || "";
      for (const s2 of p.schol) {
        const d = parseD(s2.due);
        if (d && days8(d) >= 0 && days8(d) <= 10 && !/Submitted|Won|Not/.test(s2.status)) out.push({ key: "sch|" + s2.id, when: d, title: `${nm(s2.kid)}: ${s2.name} due ${fmtD(d)}`, why: s2.needs || "Scholarship", act: "tab", id: K10, prio: 1 });
      }
      for (const a of p.agree) {
        const d = parseD(a.review);
        if (d && days8(d) <= 0) out.push({ key: "agr|" + a.id + "|" + a.review, when: d, title: `Revisit ${nm(a.kid)}\u2019s ${a.title.toLowerCase()} agreement`, why: "They\u2019re older now \u2014 does it still fit?", act: "tab", id: K10, prio: 3 });
      }
      return out;
    });
  }

  // src/plus/vault.js
  var K11 = "vault";
  var V = null;
  var loaded = false;
  var loading = false;
  var open = false;
  var lastUse = 0;
  var fails = 0;
  var waitUntil = 0;
  var filter = "all";
  var KINDS4 = [["comm", "Communication", "With", "What was said"], ["money", "Expense or payment", "Paid to or by", "What it was for"], ["event", "Something that happened", "Who was involved", "What happened"], ["doc", "Document", "What it is", "Where it\u2019s kept"], ["note", "Note", "", "Note"]];
  var save2 = () => setLocal("vault", V);
  var vaultHidden = () => !!(V && V.hide);
  async function loadVault() {
    if (loading) return;
    loading = true;
    try {
      V = await local("vault", null);
    } finally {
      loaded = true;
      loading = false;
    }
  }
  function lock() {
    open = false;
  }
  function lockIfAway(tab) {
    if (open && tab !== K11) open = false;
  }
  function vVault() {
    if (!canUse(K11)) return locked5(K11);
    if (!loaded) {
      if (!loading) loadVault().then(() => render());
      return '<p class="empty">Loading\u2026</p>';
    }
    const intro = `<p class="sub">Kept only on this phone. It never syncs to your household, never goes in backups or share links, and no one else\u2019s phone can see it.</p>`;
    if (!V || !V.pin) return `<section class="sec"><div class="card"><h2>\u{1F512} Private Vault</h2>${intro}<p class="sub" style="margin-top:8px">Choose a passcode (4\u20138 numbers). There\u2019s no way to recover it \u2014 if you forget it, the Vault has to be erased.</p>
    <label class="f" style="margin-top:10px"><span>New passcode</span><input id="pxVPin" type="password" inputmode="numeric" autocomplete="off" maxlength="8"></label><label class="f"><span>Type it again</span><input id="pxVPin2" type="password" inputmode="numeric" autocomplete="off" maxlength="8"></label><button class="btn pri" data-act="pxVSet">Create my Vault</button></div></section>`;
    if (!open) return `<section class="sec"><div class="card"><h2>\u{1F512} Private Vault</h2>${intro}<label class="f" style="margin-top:10px"><span>Passcode</span><input id="pxVPin" type="password" inputmode="numeric" autocomplete="off" maxlength="8"></label><p class="sub" id="pxVErr" ${fails ? "" : "hidden"}>${Date.now() < waitUntil ? "Too many tries. Wait 30 seconds." : "That passcode isn\u2019t right."}</p><div class="row"><button class="btn pri" data-act="pxVOpen">Open</button><button class="btn link sm" data-act="pxVForgot">Forgot it?</button></div></div></section>`;
    lastUse = Date.now();
    const E = (V.entries || []).filter((e) => filter === "all" || e.kind === filter).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    const spent = (V.entries || []).filter((e) => e.kind === "money").reduce((s2, e) => s2 + num(e.amt), 0);
    return `<div class="pxappbar" style="margin-top:6px"><button class="btn link sm" data-act="pxVLock">\u{1F512} Lock now</button><button class="btn link sm" data-act="pxVSettings">Vault settings</button></div>
    <section class="sec"><div class="sh"><h2>Private Vault</h2><button class="btn sm pri" data-act="pxVAdd">+ Entry</button></div><p class="sub">On this phone only \xB7 ${(V.entries || []).length} entries${spent ? " \xB7 expenses " + money(spent) : ""}</p>
    <div class="row pxchips" style="margin-top:8px">${[["all", "All"], ...KINDS4.map((k) => [k[0], k[1]])].map(([k, l]) => `<button class="btn sm ${filter === k ? "pri" : ""}" data-act="pxVFilter" data-id="${k}">${esc(l)}</button>`).join("")}</div>
    ${E.length ? `<div class="list" style="margin-top:10px">${E.map((e) => {
      const k = KINDS4.find((x) => x[0] === e.kind) || KINDS4[4];
      return `<button class="item" data-act="pxVAdd" data-id="${e.id}"><span class="when">${fmtD(parseD(e.date))}<br><span class="sub">${esc(e.time || "")}</span></span><span class="grow"><b>${esc(k[1])}${e.who ? " \xB7 " + esc(e.who) : ""}</b><span class="sub" style="display:block">${esc((e.text || "").slice(0, 120))}</span></span>${num(e.amt) ? `<span class="num">${money(e.amt)}</span>` : ""}</button>`;
    }).join("")}</div>` : '<p class="empty">Write things down as they happen, with the date and time. Stick to facts \u2014 that\u2019s what helps most later.</p>'}
    <div class="card" style="margin-top:14px"><h3>For your lawyer</h3><p class="sub" style="margin:4px 0 10px">One document with every entry in date order. Photos and files aren\u2019t stored here \u2014 keep those with your lawyer or in a private folder, and note where in a \u201CDocument\u201D entry.</p><button class="btn sm" data-act="pxVExport">Share the record</button></div></section>`;
  }
  function entryForm2(id2) {
    const e = (V.entries || []).find((x) => x.id === id2) || { kind: filter === "all" ? "comm" : filter, date: dstr(today()), time: nowTime() };
    const k = KINDS4.find((x) => x[0] === e.kind) || KINDS4[0];
    H().openForm({
      title: id2 ? k[1] : "New entry",
      fields: [
        { k: "kind", label: "Kind", type: "select", value: e.kind, options: KINDS4.map((x) => [x[0], x[1]]) },
        { k: "date", label: "Date", type: "date", value: e.date, req: 1 },
        { k: "time", label: "Time", type: "time", value: e.time },
        { k: "who", label: "Who (or what)", value: e.who },
        { k: "how", label: "How (text, call, email, in person)", value: e.how },
        { k: "amt", label: "Amount ($, for expenses)", type: "number", value: e.amt },
        { k: "text", label: "Details", type: "textarea", value: e.text || "", req: 1 }
      ],
      onSave: (v) => {
        V.entries = V.entries || [];
        const o = { ...v, amt: num(v.amt) || "" };
        if (id2) Object.assign(e, o);
        else V.entries.push({ id: uid(), ...o, added: (/* @__PURE__ */ new Date()).toISOString() });
        save2();
      },
      onDelete: id2 ? () => {
        V.entries = V.entries.filter((x) => x.id !== id2);
        save2();
      } : null
    });
  }
  async function exportRecord() {
    const rows = (V.entries || []).slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Personal record</title><style>body{font:14px/1.5 -apple-system,system-ui,sans-serif;max-width:820px;margin:24px auto;padding:0 18px;color:#1d2a30}table{width:100%;border-collapse:collapse}td,th{padding:6px 8px 6px 0;border-bottom:1px solid #e3e8ea;text-align:left;vertical-align:top}.m{color:#5c6b70}</style></head><body><h1>Personal record</h1><p class="m">Prepared ${dstr(today())}. ${rows.length} entries, written at the time in a private notebook.</p>
    <table><tr><th>Date</th><th>Time</th><th>Kind</th><th>Who</th><th>How</th><th>Amount</th><th>Details</th></tr>${rows.map((e) => `<tr><td>${esc(e.date)}</td><td>${esc(e.time || "")}</td><td>${esc((KINDS4.find((k) => k[0] === e.kind) || KINDS4[4])[1])}</td><td>${esc(e.who || "")}</td><td>${esc(e.how || "")}</td><td>${num(e.amt) ? money(e.amt) : ""}</td><td>${esc(e.text || "").replace(/\n/g, "<br>")}</td></tr>`).join("")}</table></body></html>`;
    const name = "Personal record " + dstr(today()) + ".html";
    if (NATIVE) {
      const w = await Filesystem.writeFile({ path: name, directory: Directory.Cache, data: html, encoding: Encoding.UTF8 });
      await Share.share({ title: name, files: [w.uri] }).catch(() => {
      });
      await Filesystem.deleteFile({ path: name, directory: Directory.Cache }).catch(() => {
      });
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
      a.download = name;
      a.click();
    }
  }
  var hash = async (pin, salt) => sha256(salt + ":" + pin);
  function registerVault() {
    const H0 = H();
    H0.ICONSET.lock = H0.ICONSET.lock || "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4";
    if (!H0.MODX.some((m) => m.k === K11)) H0.MODX.push({ k: K11, name: "Vault", icon: "lock", view: vVault, title: "Private Vault", on: false });
    loadVault();
    act("pxVSet", async () => {
      const a = (document.getElementById("pxVPin") || {}).value || "", b = (document.getElementById("pxVPin2") || {}).value || "";
      if (!/^\d{4,8}$/.test(a)) return toast("Use 4 to 8 numbers");
      if (a !== b) return toast("Those don\u2019t match");
      const salt = uid() + uid();
      V = { pin: await hash(a, salt), salt, entries: [], hide: false };
      await save2();
      open = true;
      render();
    });
    act("pxVOpen", async () => {
      if (Date.now() < waitUntil) return toast("Wait a few seconds and try again");
      const a = (document.getElementById("pxVPin") || {}).value || "";
      if (V && await hash(a, V.salt) === V.pin) {
        open = true;
        fails = 0;
        render();
      } else {
        fails++;
        if (fails >= 5) {
          waitUntil = Date.now() + 3e4;
          fails = 0;
        }
        render();
        const el2 = document.getElementById("pxVErr");
        if (el2) el2.hidden = false;
      }
    });
    act("pxVLock", () => {
      lock();
      render();
    });
    act("pxVAdd", (id2) => entryForm2(id2));
    act("pxVFilter", (k) => {
      filter = k;
      render();
    });
    act("pxVExport", () => exportRecord());
    act("pxVForgot", () => H().openForm({ title: "Erase the Vault?", note: "There\u2019s no way to recover the passcode. Erasing deletes everything in the Vault on this phone, for good.", fields: [{ k: "ok", label: "Type ERASE to confirm", req: 1 }], check: (v) => v.ok !== "ERASE" ? "Type ERASE in capitals to confirm." : "", onSave: async () => {
      V = null;
      loaded = true;
      await setLocal("vault", null);
      open = false;
      setTimeout(render, 50);
    } }));
    act("pxVSettings", () => H().openForm({ title: "Vault settings", fields: [{ k: "hide", label: "Hide the Vault from the Apps screen (open it from Settings instead)", type: "check", value: !!V.hide }], onSave: (v) => {
      V.hide = !!v.hide;
      save2();
    } }));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && open) {
        lock();
        if (H().ui.tab === K11) render();
      }
    });
    setInterval(() => {
      if (open && Date.now() - lastUse > 18e4) {
        lock();
        if (H().ui.tab === K11) render();
      }
    }, 15e3);
  }

  // src/plus/share.js
  var CLOUD = () => !!(config_default.SUPABASE_URL && config_default.SUPABASE_ANON_KEY);
  async function rpc(fn, args) {
    const r = await fetch(`${config_default.SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: config_default.SUPABASE_ANON_KEY, Authorization: "Bearer " + config_default.SUPABASE_ANON_KEY, "Content-Type": "application/json" }, body: JSON.stringify(args) });
    if (!r.ok) throw new Error(await r.text());
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  }
  async function inviteCode() {
    const p = PX();
    if (p.invite) return p.invite;
    const h = await sha256(userId() || String(Math.random()));
    p.invite = parseInt(h.slice(0, 10), 16).toString(36).toUpperCase().slice(0, 6).padStart(6, "H");
    commit();
    return p.invite;
  }
  var appLink = (code) => config_default.SITE_URL ? `${config_default.SITE_URL.replace(/\/$/, "")}/?r=${encodeURIComponent(code)}` : config_default.APP_STORE_URL || config_default.PLAY_STORE_URL || "";
  function wishlistData(who) {
    const items = (S2().giftList || []).filter((g) => (g.who || "") === who && !g.got);
    const base = String(window.BLOBU || "");
    const img = (g) => {
      const i = g.imgs && g.imgs[0] || g.img;
      return i && /^https:/.test(base) ? base + i : "";
    };
    return { who, items: items.map((g) => ({ text: g.text || "Gift idea", price: num(g.price) || null, link: /^https:\/\//.test(g.link || "") ? g.link : "", img: img(g) })) };
  }
  function mealsData() {
    const days10 = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(today(), i), ds2 = dstr(d);
      const L2 = (S2().plan || {})[ds2] || [];
      days10.push({ day: WD[d.getDay()], date: fmtD(d), meals: L2.map((m) => m.nm || m.name || "").filter(Boolean) });
    }
    return { days: days10 };
  }
  function listData(id2) {
    const l = (S2().lists || []).find((x) => x.id === id2) || (S2().lists || [])[0];
    return l ? { name: l.name, items: (l.items || []).filter((x) => !x.done).map((x) => x.text) } : { name: "List", items: [] };
  }
  async function createShare(kind, title, data) {
    if (!CLOUD()) {
      toast("Share links need the online service set up (see the launch guide)");
      return null;
    }
    if (!config_default.SITE_URL) {
      toast("Share links need your website address set (see the launch guide)");
      return null;
    }
    try {
      const r = await rpc("hh_share_create", { p_owner: userId(), p_kind: kind, p_title: title.slice(0, 80), p_data: data });
      const code = await inviteCode();
      const url = `${config_default.SITE_URL.replace(/\/$/, "")}/s.html?i=${encodeURIComponent(r.id)}&r=${code}`;
      PX().shares.unshift({ id: r.id, kind, title, url, at: dstr(today()) });
      PX().shares = PX().shares.slice(0, 50);
      commit();
      return url;
    } catch (e) {
      toast("Couldn\u2019t make the link. Check your connection.");
      return null;
    }
  }
  async function shareUrl(url, title, text) {
    try {
      await Share.share({ title, text, url, dialogTitle: title });
    } catch (e) {
      try {
        await navigator.clipboard.writeText(url);
        toast("Link copied");
      } catch (x) {
        toast(url);
      }
    }
  }
  function shareSheet() {
    const people2 = [...new Set((S2().giftList || []).filter((g) => !g.got && g.who).map((g) => g.who))];
    const p = PX();
    sheet(`<h2>Share</h2><p class="sub" style="margin:4px 0 12px">Send a link anyone can open \u2014 no app needed. Great for grandparents asking \u201Cwhat do the kids want?\u201D</p>
    <div class="addgrid">${people2.map((w) => `<button class="addopt" data-act="pxShareWish" data-id="${esc(w)}"><b>${esc(w)}\u2019s wishlist</b><span class="sub">${(S2().giftList || []).filter((g) => g.who === w && !g.got).length} ideas</span></button>`).join("")}
    <button class="addopt" data-act="pxShareMeals"><b>This week\u2019s dinners</b><span class="sub">For whoever is cooking or shopping</span></button>
    <button class="addopt" data-act="pxShareList"><b>My to-do list</b><span class="sub">Open items only</span></button>
    <button class="addopt" data-act="pxCard"><b>Social card</b><span class="sub">An image for Instagram or TikTok stories</span></button>
    <button class="addopt" data-act="pxInvite"><b>Invite friends</b><span class="sub">Share the app with your code</span></button></div>
    ${p.shares.length ? `<h3 style="margin-top:14px">Your links</h3><div class="list">${p.shares.slice(0, 10).map((x) => `<div class="item"><span class="grow"><b>${esc(x.title)}</b><span class="sub" style="display:block">${esc(x.at)}</span></span><button class="btn sm" data-act="pxShareAgain" data-id="${esc(x.id)}">Send</button><button class="btn sm del" data-act="pxShareDel" data-id="${esc(x.id)}">Stop sharing</button></div>`).join("")}</div>` : ""}`, "Share");
  }
  var W = 1080;
  var Hh = 1920;
  async function fonts() {
    try {
      await Promise.all(["700 64px Caveat", '400 44px "Patrick Hand"', "800 40px Inter"].map((f3) => document.fonts.load(f3)));
    } catch (e) {
    }
  }
  function wrap(ctx, text, x, y, maxW, lh, maxLines = 3) {
    const words = String(text).split(/\s+/);
    let line = "", n2 = 0;
    for (const w of words) {
      const t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) {
        ctx.fillText(line, x, y);
        y += lh;
        line = w;
        if (++n2 >= maxLines - 1) {
          line = (line + " " + words.slice(words.indexOf(w) + 1).join(" ")).slice(0, 40) + "\u2026";
          break;
        }
      } else line = t;
    }
    if (line) {
      ctx.fillText(line, x, y);
      y += lh;
    }
    return y;
  }
  async function drawCard(kind, opt = {}) {
    await fonts();
    const c = document.createElement("canvas");
    c.width = W;
    c.height = Hh;
    const x = c.getContext("2d");
    const teal = "#0f4c5c", coral = "#d4452a", paper = "#f7f3ea", ink = "#1d2b30";
    x.fillStyle = paper;
    x.fillRect(0, 0, W, Hh);
    x.fillStyle = teal;
    x.fillRect(0, 0, W, 300);
    x.fillStyle = "#fff";
    x.font = "800 40px Inter, system-ui, sans-serif";
    x.fillText("HOUSEHOLD HUB", 80, 110);
    x.font = "700 92px Caveat, cursive";
    const head = { week: "Our week", money: "Money this week", wish: (opt.who || "Our") + "\u2019s wishlist", meals: "Dinners this week" }[kind];
    x.fillText(head, 80, 230);
    x.fillStyle = ink;
    let y = 420;
    const line = (l, r, col, ind = 340) => {
      x.font = "700 56px Caveat, cursive";
      x.fillStyle = col || teal;
      x.fillText(l, 80, y);
      x.font = '400 48px "Patrick Hand", cursive';
      x.fillStyle = ink;
      y = wrap(x, r, ind, y, W - ind - 80, 58, 2) + 34;
      x.strokeStyle = "#e4dccb";
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(80, y - 30);
      x.lineTo(W - 80, y - 30);
      x.stroke();
    };
    if (kind === "week") {
      const ev = upcoming(7);
      const y0 = y;
      for (let i = 0; i < 7; i++) {
        y = Math.max(y, y0 + i * 182);
        const d = addDays(today(), i), ds2 = dstr(d);
        const its = ev.filter((e) => dstr(e.d) === ds2).map((e) => opt.hide ? "\u2022\u2022\u2022" : e.t);
        line(WD[d.getDay()].slice(0, 3) + " " + d.getDate(), its.join(", ") || "\u2014", i === 0 ? coral : teal);
      }
    }
    if (kind === "meals") {
      const m = mealsData();
      const y0 = y;
      m.days.forEach((d, i) => {
        y = Math.max(y, y0 + i * 182);
        line(d.day.slice(0, 3), d.meals.join(", ") || "\u2014");
      });
    }
    if (kind === "wish") {
      const y0 = y;
      for (const [i, it2] of wishlistData(opt.who).items.slice(0, 10).entries()) {
        y = Math.max(y, y0 + i * 125);
        line("\u2661", it2.text + (it2.price && !opt.hide ? "  \xB7  $" + Math.round(it2.price) : ""), coral, 160);
      }
    }
    if (kind === "money") {
      let st2 = null;
      try {
        st2 = H().stsAt(dstr(today()));
      } catch (e) {
      }
      const bills = billsDue(31);
      const due = bills.length;
      x.font = "800 44px Inter, system-ui, sans-serif";
      x.fillStyle = "#566a71";
      x.fillText("SAFE TO SPEND TODAY", 80, y);
      y += 150;
      x.font = "700 170px Caveat, cursive";
      x.fillStyle = teal;
      x.fillText(opt.hide ? st2 && st2.short ? "Tight week" : "On track \u2713" : st2 ? money(st2.avail) : "\u2014", 80, y);
      y += 120;
      x.font = '400 50px "Patrick Hand", cursive';
      x.fillStyle = ink;
      y = wrap(x, due ? `${due} bill${due === 1 ? "" : "s"} coming up this month \u2014 all planned for.` : "No bills left this month.", 80, y, W - 160, 62, 3) + 40;
      const done = (PX().checkins || []).length;
      if (done) {
        y = wrap(x, `${done} weekly money check-in${done === 1 ? "" : "s"} done. Fewer surprises, fewer fights.`, 80, y, W - 160, 62, 3);
      }
    }
    x.fillStyle = teal;
    x.fillRect(0, Hh - 220, W, 220);
    x.fillStyle = "#fff";
    x.font = "700 64px Caveat, cursive";
    x.fillText("Get it out of your head.", 80, Hh - 130);
    x.font = "800 34px Inter, system-ui, sans-serif";
    const code = await inviteCode();
    x.fillText(`Household Hub \xB7 invite code ${code}`, 80, Hh - 70);
    return c.toDataURL("image/png");
  }
  async function saveImage(dataUrl, name) {
    if (NATIVE) {
      const w = await Filesystem.writeFile({ path: name, directory: Directory.Cache, data: dataUrl.split(",")[1] });
      await Share.share({ title: "Household Hub", files: [w.uri] }).catch(() => {
      });
    } else {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = name;
      a.click();
    }
  }
  async function cardSheet(kind = "week", hide = true, who) {
    const people2 = [...new Set((S2().giftList || []).filter((g) => !g.got && g.who).map((g) => g.who))];
    who = who || people2[0];
    sheet('<h2>Social card</h2><p class="sub">Making your image\u2026</p>', "Social card");
    const url = await drawCard(kind, { hide, who });
    sheet(`<h2>Social card</h2><div class="seg" role="group" aria-label="Card type">${[["week", "Week"], ["money", "Money"], ["meals", "Dinners"], ...people2.length ? [["wish", "Wishlist"]] : []].map(([k, l]) => `<button aria-pressed="${k === kind}" data-act="pxCardKind" data-id="${k}|${hide ? 1 : 0}|${esc(who || "")}">${l}</button>`).join("")}</div>
    <label class="f ck"><input type="checkbox" id="pxhide" ${hide ? "checked" : ""}><span>Hide private details (amounts and event names)</span></label>
    <img class="pxcardimg" src="${url}" alt="Preview of your story image"><p class="sub small">Story size (1080 \xD7 1920). Your invite code is on it, so friends who join give you credit.</p>`, "Social card", "Done", `<button class="btn pri" id="pxsave">Share image</button>`);
    document.getElementById("pxhide").onchange = (e) => cardSheet(kind, e.target.checked, who);
    document.getElementById("pxsave").onclick = () => saveImage(url, `household-hub-${kind}.png`);
  }
  async function applyFilming() {
    document.documentElement.classList.toggle("pxfilm", !!await local("filming", false));
  }
  function registerShareActions() {
    act("pxShare", () => shareSheet());
    act("pxShareWish", async (who) => {
      const url = await createShare("wishlist", who + "\u2019s wishlist", wishlistData(who));
      if (url) shareUrl(url, who + "\u2019s wishlist", `Gift ideas for ${who}:`);
    });
    act("pxShareMeals", async () => {
      const url = await createShare("meals", "Dinners this week", mealsData());
      if (url) shareUrl(url, "Dinners this week", "Here\u2019s what\u2019s for dinner this week:");
    });
    act("pxShareList", async () => {
      const d = listData();
      const url = await createShare("list", d.name, d);
      if (url) shareUrl(url, d.name, d.name + ":");
    });
    act("pxShareAgain", (id2) => {
      const x = PX().shares.find((s2) => s2.id === id2);
      if (x) shareUrl(x.url, x.title, x.title);
    });
    act("pxShareDel", async (id2) => {
      try {
        await rpc("hh_share_delete", { p_owner: userId(), p_id: id2 });
      } catch (e) {
      }
      PX().shares = PX().shares.filter((s2) => s2.id !== id2);
      commit();
      shareSheet();
    });
    act("pxCard", () => cardSheet());
    act("pxCardKind", (v) => {
      const [k, h, w] = v.split("|");
      cardSheet(k, h === "1", w);
    });
    act("pxInvite", async () => {
      const code = await inviteCode();
      const link = appLink(code);
      shareUrl(link, "Household Hub", `I keep our family\u2019s calendar, bills, meals and lists in Household Hub. Try it free${link ? "" : " \u2014 search Household Hub in the app store"} and use my code ${code}.`);
    });
    act("pxFilm", async () => {
      const on2 = !await local("filming", false);
      await setLocal("filming", on2);
      await applyFilming();
      toast(on2 ? "Filming mode on: amounts and names are blurred" : "Filming mode off");
    });
  }
  async function recordAttribution(code) {
    if (!CLOUD() || !code) return;
    try {
      await rpc("hh_attribute", { p_owner: userId(), p_code: code });
    } catch (e) {
    }
  }

  // src/plus/free.js
  var days9 = (d) => Math.round((d - today()) / 864e5);
  var P13 = () => {
    const p = PX();
    p.counts = Array.isArray(p.counts) ? p.counts : [];
    p.helpers = Array.isArray(p.helpers) ? p.helpers : [];
    return p;
  };
  function countdownStrip() {
    const c = P13().counts.filter((x) => x.home !== false && parseD(x.date) && days9(parseD(x.date)) >= 0).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
    return c.length ? `<div class="pxcounts">${c.map((x) => `<button class="pxcount" data-act="tab" data-id="count"><span class="em">${esc(x.em || "\u23F3")}</span><b>${days9(parseD(x.date))}</b><span>${days9(parseD(x.date)) === 1 ? "day" : "days"} to ${esc(x.title)}</span></button>`).join("")}</div>` : "";
  }
  function vCount() {
    const L2 = P13().counts.slice().sort((a, b) => a.date.localeCompare(b.date));
    const up = L2.filter((x) => days9(parseD(x.date)) >= 0), past = L2.filter((x) => days9(parseD(x.date)) < 0);
    return `<section class="sec"><div class="sh"><h2>Countdowns</h2><button class="btn sm pri" data-act="pxCount">+ Countdown</button></div>
    ${up.length ? `<div class="pxcountlist">${up.map((x) => `<button class="card pxcountbig" data-act="pxCount" data-id="${x.id}"><span class="em">${esc(x.em || "\u23F3")}</span><span class="n">${days9(parseD(x.date))}</span><span class="grow"><b>${esc(x.title)}</b><span class="sub" style="display:block">${days9(parseD(x.date)) === 0 ? "Today!" : WD[parseD(x.date).getDay()] + ", " + fmtD(parseD(x.date)) + " " + x.date.slice(0, 4)}${x.sleeps ? ` \xB7 ${days9(parseD(x.date))} sleeps` : ""}</span></span></button>`).join("")}</div>` : '<p class="empty">Deployment homecoming, a due date, the wedding, vacation, the last day of school \u2014 count down together.</p>'}
    ${past.length ? `<details class="pxhelp"><summary>Past (${past.length})</summary>${past.map((x) => `<button class="item pxrowbtn" data-act="pxCount" data-id="${x.id}"><span class="grow">${esc(x.em || "")} ${esc(x.title)}</span><span class="sub">${fmtD(parseD(x.date))} ${x.date.slice(0, 4)}</span></button>`).join("")}</details>` : ""}</section>`;
  }
  function countEdit(id2) {
    const p = P13();
    const x = p.counts.find((c) => c.id === id2) || { em: "\u23F3", home: true };
    H().openForm({
      title: id2 ? x.title : "Add a countdown",
      fields: [{ k: "title", label: "Counting down to", value: x.title, req: 1, ph: "Dad comes home, Baby\u2019s due, Disney" }, { k: "date", label: "Date", type: "date", value: x.date, req: 1 }, { k: "em", label: "Emoji", type: "list", value: x.em, options: ["\u23F3", "\u{1F396}\uFE0F", "\u{1F476}", "\u{1F48D}", "\u2708\uFE0F", "\u{1F3D6}\uFE0F", "\u{1F384}", "\u{1F382}", "\u{1F393}", "\u{1F3E1}", "\u2764\uFE0F"] }, { k: "home", label: "Show on the home screen", type: "check", value: x.home !== false }, { k: "sleeps", label: "Also say \u201Csleeps\u201D (for little kids)", type: "check", value: !!x.sleeps }],
      onSave: (v) => {
        const o = { ...v, em: [...v.em || "\u23F3"][0] || "\u23F3" };
        if (id2) Object.assign(x, o);
        else p.counts.push({ id: uid(), ...o });
      },
      onDelete: id2 ? () => {
        p.counts = p.counts.filter((c) => c.id !== id2);
      } : null
    });
  }
  var EXTRA = {
    "Planning": { "House hunting": ["Get pre-approved", "Set a budget including closing costs", "List must-haves and nice-to-haves", "Pick neighborhoods and schools", "Choose an agent", "Tour homes and take notes", "Inspection", "Appraisal", "Final walk-through", "Closing day"], "Wedding planning": ["Set the budget", "Guest list", "Pick the date and venue", "Officiant", "Photographer", "Caterer and cake", "Attire", "Invitations", "Marriage license", "Rings"], "Baby on the way": ["Choose a doctor or midwife", "Tell work and plan leave", "Childcare plan", "Car seat installed", "Crib and sleep space", "Hospital bag", "Pick a pediatrician", "Freezer meals"], "Downsizing": ["Decide what to keep, give, sell and donate", "Ask family what they want", "Measure the new place", "Get estimates from movers", "Sell large furniture", "Shred old papers", "Update address everywhere"], "Starting college": ["Housing forms", "Health forms and immunization records", "Meal plan", "Bank account", "Dorm supplies", "Textbooks", "Move-in day plan"] },
    "Everyday": { "Hospital bag": ["ID and insurance card", "Phone charger", "Comfortable clothes", "Toiletries", "Snacks", "Going-home outfit", "Car seat installed"], "Before a trip": ["Hold the mail", "Stop deliveries", "Pet care set", "Medicines packed", "Chargers", "Lights on timers", "Trash out", "Thermostat set"], "Holiday hosting": ["Guest list and beds", "Menu", "Grocery order", "Clean guest room", "Extra towels", "Plan the cooking timeline"], "End of the school year": ["Teacher gifts", "Return library books", "Summer camp forms", "Clean out backpacks", "Next year\u2019s supply list"], "Emergency kit": ["Water for 3 days", "Food that keeps", "Flashlights and batteries", "First aid kit", "Medicines", "Copies of IDs and insurance", "Phone chargers and battery pack", "Cash"], "New town setup": ["Doctor and dentist", "Pediatrician", "Vet", "Pharmacy", "Schools and enrollment", "Utilities and internet", "Driver\u2019s license and registration", "Library card", "Places of worship and community groups"] }
  };
  function allTemplates() {
    const fam = {};
    for (const t of TYPES2) for (const [n2, items] of Object.entries(t[7] || {})) fam[n2] = items;
    return { ...EXTRA, "For your kind of family": fam };
  }
  function vChecklists() {
    const T2 = allTemplates(), have = new Set((S2().lists || []).map((l) => l.name));
    return `<section class="sec"><h2>Checklists</h2><p class="sub">Ready-made lists for big moments. Tap one to add it to your Lists \u2014 then make it yours.</p></section>
    ${Object.entries(T2).map(([g, L2]) => `<section class="sec"><h3 class="pxgh">${esc(g)}</h3><div class="addgrid">${Object.entries(L2).map(([n2, items]) => `<button class="addopt" data-act="pxTpl" data-id="${esc(n2)}"><b>${esc(n2)}${have.has(n2) ? " \u2713" : ""}</b><span class="sub">${items.length} items \xB7 ${esc(items.slice(0, 3).join(", "))}\u2026</span></button>`).join("")}</div></section>`).join("")}`;
  }
  function addTemplate(n2) {
    const T2 = allTemplates();
    let items = null;
    for (const L2 of Object.values(T2)) if (L2[n2]) items = L2[n2];
    if (!items) return false;
    const s2 = S2();
    s2.lists = s2.lists || [];
    if (s2.lists.some((l) => l.name === n2)) return true;
    s2.lists.push({ id: uid(), name: n2, items: items.map((text) => ({ id: uid(), text, done: false })) });
    return true;
  }
  var WHAT = ["Dinner", "Lunch", "Groceries", "Ride", "Childcare", "Pet care", "Yard or chores", "Visit"];
  function vHelpers() {
    const L2 = P13().helpers.slice().reverse();
    return `<section class="sec"><div class="sh"><h2>Helpers</h2><button class="btn sm pri" data-act="pxHelpNew">+ Sign-up</button></div><p class="sub">A new baby, surgery, a loss, a deployment \u2014 make a link friends can open (no app needed) and sign up to bring dinner, drive, or help.</p></section>
    ${L2.map((h) => {
      const claimed = h.slots.filter((x) => x.by).length;
      return `<section class="sec"><div class="card"><div class="sh"><h3>${esc(h.title)}</h3><span class="sub">${claimed} of ${h.slots.length} taken</span></div>${h.notes ? `<p class="sub pre">${esc(h.notes)}</p>` : ""}
      <div class="list" style="margin-top:8px">${h.slots.map((x) => `<div class="item"><span class="when">${WD[parseD(x.date).getDay()].slice(0, 3)} ${fmtD(parseD(x.date))}</span><span class="grow"><b>${esc(x.what)}</b><span class="sub" style="display:block">${x.by ? "\u2713 " + esc(x.by) + (x.note ? " \u2014 " + esc(x.note) : "") : "Open"}</span></span></div>`).join("")}</div>
      <div class="row" style="margin-top:10px">${h.share ? `<button class="btn sm pri" data-act="pxHelpSend" data-id="${h.id}">Send the link</button><button class="btn sm" data-act="pxHelpRefresh" data-id="${h.id}">Check for sign-ups</button>` : `<button class="btn sm pri" data-act="pxHelpShare" data-id="${h.id}">Make the link</button>`}<button class="btn link sm" data-act="pxHelpDel" data-id="${h.id}">Delete</button></div></div></section>`;
    }).join("")}`;
  }
  function helperNew() {
    H().openForm({
      title: "New sign-up",
      note: "Anyone with the link can see this, so don\u2019t put your full address here \u2014 send it to helpers yourself.",
      fields: [{ k: "title", label: "Title", req: 1, ph: "Meals for the Garcias" }, { k: "what", label: "What you need", type: "select", value: "Dinner", options: WHAT.map((w) => [w, w]) }, { k: "start", label: "Starting", type: "date", value: dstr(addDays(today(), 1)), req: 1 }, { k: "n", label: "How many days", type: "number", value: 14 }, { k: "skip", label: "Skip weekends", type: "check", value: false }, { k: "notes", label: "Notes for helpers", type: "textarea", ph: "Allergies: peanuts. Drop off by 5:30. Cooler on the porch." }],
      onSave: (v) => {
        const slots = [];
        let d = parseD(v.start);
        for (let i = 0; slots.length < Math.min(60, Math.max(1, +v.n || 14)) && i < 120; i++, d = addDays(d, 1)) {
          if (v.skip && (d.getDay() === 0 || d.getDay() === 6)) continue;
          slots.push({ id: uid(), date: dstr(d), what: v.what });
        }
        P13().helpers.push({ id: uid(), title: v.title, notes: v.notes, slots });
      }
    });
  }
  var pub = (h) => ({ notes: h.notes || "", slots: h.slots.map((x) => ({ id: x.id, date: x.date, what: x.what, by: x.by || "" })) });
  async function refresh(h, quiet) {
    if (!h.share || !CLOUD()) return;
    try {
      const j = await rpc("hh_share_get", { p_id: h.share.id });
      if (!j || !j.data) return;
      let n2 = 0;
      const s2 = S2();
      for (const r of j.data.slots || []) {
        const x = h.slots.find((y) => y.id === r.id);
        if (x && r.by && x.by !== r.by) {
          x.by = r.by;
          x.note = r.note || "";
          n2++;
          const d = parseD(x.date);
          s2.events = s2.events.filter((e) => e.src !== "help:" + x.id);
          s2.events.push({ id: uid(), title: `${x.what} from ${x.by}`, kind: "Event", m: d.getMonth() + 1, d: d.getDate(), sy: d.getFullYear(), y: "", rep: "none", once: true, len: 1, note: x.note || "", src: "help:" + x.id });
        }
      }
      syncHelperMeals();
      commit();
      if (!quiet) toast(n2 ? `${n2} new sign-up${n2 > 1 ? "s" : ""} \u2014 added to your calendar and meal plan` : "No new sign-ups yet");
    } catch (e) {
      if (!quiet) toast("Couldn\u2019t check. Try again.");
    }
  }
  function refreshHelpers() {
    for (const h of P13().helpers) if (h.share && h.slots.some((x) => !x.by && days9(parseD(x.date)) >= 0)) refresh(h, true);
  }
  function registerFree() {
    const H0 = H();
    Object.assign(H0.ICONSET, { hourglass: H0.ICONSET.hourglass || "M6 3h12M6 21h12M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9", checks: H0.ICONSET.checks || "M3 6l2 2 4-4M3 13l2 2 4-4M3 20l2 2 4-4M12 7h9M12 14h9M12 21h9", hands: H0.ICONSET.hands || "M12 21s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z" });
    for (const d of [{ k: "count", name: "Countdowns", icon: "hourglass", view: vCount }, { k: "checklists", name: "Checklists", icon: "checks", view: vChecklists }, { k: "helpers", name: "Helpers", icon: "hands", view: vHelpers }]) if (!H0.MODX.some((m) => m.k === d.k)) H0.MODX.push({ ...d, title: d.name, on: false });
    act("pxCount", (id2) => countEdit(id2));
    act("pxTpl", (n2) => {
      if (addTemplate(n2)) {
        commit();
        toast("Added to Lists");
        H().A.tab("proj");
      }
    });
    act("pxHelpNew", () => helperNew());
    act("pxHelpShare", async (id2) => {
      const h = P13().helpers.find((x) => x.id === id2);
      if (!h) return;
      const url = await createShare("helpers", h.title, pub(h));
      if (!url) return;
      const sid = new URL(url).searchParams.get("i");
      h.share = { id: sid, url };
      commit();
      shareUrl(url, h.title, "Sign up to help: ");
    });
    act("pxHelpSend", (id2) => {
      const h = P13().helpers.find((x) => x.id === id2);
      if (h && h.share) shareUrl(h.share.url, h.title, "Sign up to help: ");
    });
    act("pxHelpRefresh", (id2) => {
      const h = P13().helpers.find((x) => x.id === id2);
      if (h) refresh(h);
    });
    act("pxHelpDel", (id2) => H().openForm({ title: "Delete this sign-up?", note: "The link will stop working.", fields: [], onSave: async () => {
      const p = P13(), h = p.helpers.find((x) => x.id === id2);
      if (h && h.share) {
        try {
          await rpc("hh_share_delete", { p_owner: userId(), p_id: h.share.id });
        } catch (e) {
        }
      }
      p.helpers = p.helpers.filter((x) => x.id !== id2);
    } }));
    setTimeout(refreshHelpers, 4e3);
  }

  // src/plus/today.js
  var greet = () => {
    const h = (/* @__PURE__ */ new Date()).getHours();
    return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  };
  var wid = (title, body, act2, id2, label) => `<div class="card pxwid"><div class="sh"><b>${title}</b>${act2 ? `<button class="btn link sm" data-act="${act2}" ${id2 ? `data-id="${esc(id2)}"` : ""}>${label || "Open \u203A"}</button>` : ""}</div>${body}</div>`;
  function vToday() {
    const p = PX(), s2 = S2(), td = dstr(today()), me = (p.members[0] || {}).name;
    const ev = upcoming(1).filter((x) => dstr(x.d) === td);
    const out = [];
    out.push(`<div class="pxhello"><h2>${greet()}${me ? ", " + esc(me) : ""}</h2><p class="sub">${WD[today().getDay()]}, ${fmtD(today())}${ev.length ? ` \xB7 ${ev.length} thing${ev.length > 1 ? "s" : ""} on the calendar` : ""}</p></div>`);
    out.push(countdownStrip());
    out.push(setupCard());
    out.push(aheadCard());
    out.push(wid("\u{1F4C5} Today", ev.length ? `<div class="list">${ev.slice(0, 6).map((x) => `<div class="item"><span class="grow">${esc(x.t)}</span></div>`).join("")}</div>` : '<p class="sub">Nothing on the calendar today.</p>', "tab", "home", "Calendar \u203A"));
    if (canUse("coparent") && p.cp && p.cp.pattern) {
      const w = custodyOn(today());
      if (w) out.push(wid("\u{1F3E1} Today the kids are with", `<p class="pxbig sm">${esc(w === "A" ? p.cp.a || "Parent A" : p.cp.b || "Parent B")}</p>`, "tab", "coparent"));
    }
    out.push(trackerWidgets(3));
    const din = (s2.plan || {})[td] || [];
    if (din.length || (s2.recipes || []).length) out.push(wid("\u{1F37D}\uFE0F Dinner tonight", din.length ? `<p>${din.map((m) => esc(m.nm || m.name || "Planned")).join(", ")}</p>` : '<p class="sub">Not planned yet.</p>', "tab", "meals", "Meals \u203A"));
    const bills = billsDue(7);
    if ((s2.bills || []).length) out.push(wid("\u{1F4B5} Bills this week", bills.length ? `<p>${bills.length} due \xB7 <b>${money(bills.reduce((a, x) => a + num(x.amt), 0))}</b></p><p class="sub">${bills.slice(0, 3).map((x) => esc(x.b.name) + " " + fmtD(x.d)).join(" \xB7 ")}</p>` : '<p class="sub">No bills due this week.</p>', "tab", "save", "Money \u203A"));
    if (canUse("chores") && (p.chores || []).length) {
      const n2 = choresLeftToday();
      out.push(wid("\u2705 Chores", `<p>${n2 ? `${n2} left today` : "All done today \u{1F389}"}</p>`, "tab", "chores"));
    }
    if (canUse("student") && p.st && (p.st.tasks || []).length) {
      const due = p.st.tasks.filter((x) => !x.done && x.due && x.due <= dstr(addDays(today(), 1)));
      out.push(wid("\u{1F392} Homework", `<p>${due.length ? due.length + " due by tomorrow" : "Nothing due by tomorrow"}</p>`, "tab", "student"));
    }
    if (canUse("teacher") && p.tc && (p.tc.periods || []).length && today().getDay() % 6) {
      const per = p.tc.periods.filter((x) => !(x.days || []).length || x.days.includes(today().getDay()));
      const planned = per.filter((x) => p.tc.plans[td + "|" + x.id]).length;
      out.push(wid("\u{1F34E} Classes today", `<p>${planned} of ${per.length} planned</p>`, "tab", "teacher"));
    }
    const L2 = (s2.lists || [])[0];
    if (L2) {
      const open2 = (L2.items || []).filter((x) => !x.done);
      out.push(wid("\u{1F4DD} " + esc(L2.name), open2.length ? `<div class="list">${open2.slice(0, 4).map((x) => `<div class="item"><span class="grow">${esc(x.text)}</span></div>`).join("")}</div>${open2.length > 4 ? `<p class="sub">+${open2.length - 4} more</p>` : ""}` : '<p class="sub">All done.</p>', "tab", "proj", "Lists \u203A"));
    }
    if (!p.profile && LAUNCH.profile !== false) out.push(`<button class="card pxfamcta" data-act="pxFamily"><b>Make Today yours</b><span class="sub">Tell us who\u2019s using this \u2014 families, students, teachers, gym \u2014 and Today fills in with what matters to you.</span></button>`);
    return `<section class="pxtoday">${out.filter(Boolean).join("")}</section>`;
  }
  function vHousehold() {
    const p = PX(), t = trialInfo();
    const row2 = (a, title, sub, id2) => `<button class="item" data-act="${a}" ${id2 ? `data-id="${id2}"` : ""}><span class="grow"><b>${title}</b><span class="sub" style="display:block">${sub}</span></span><span aria-hidden="true">\u203A</span></button>`;
    const shared = (window.__hubIdentity && window.__hubIdentity().mode) === "shared";
    return `<section class="sec"><h2>Our household</h2><div class="pxpeople">${p.members.map((m) => `<span class="pxperson" style="--c:${esc(m.color || "#0f4c5c")}">${esc((m.name || "?")[0])}<small>${esc(m.name)}</small></span>`).join("")}<button class="pxperson add" data-act="pxSetMembers" aria-label="Add or edit people">+<small>People</small></button></div></section>
    <section class="sec"><div class="list">
      ${row2("hubShare", shared ? "Household sharing is on" : "Share with your household", shared ? "Everyone\u2019s phones stay in sync" : "Invite your partner or family \u2014 everything syncs")}
      ${LAUNCH.profile === false ? "" : row2("pxFamily", "Who\u2019s using this", p.profile ? (p.profile.types || []).length + " picked \u2014 change what\u2019s set up for you" : "Families, students, teachers, gym \u2014 set it up for you")}
      ${row2("pxInfo", "Household info", "Wi-Fi, doctors, school, routines, where things are")}
      ${row2("pxHandover", "Handover guide", "Everything someone needs to take over \u2014 for a partner or sitter")}
      ${row2("pxOwners", "Who handles what", "Split the mental load fairly")}
      ${row2("pxLayers", "What shows on my calendar", "Refills, renewals, custody days, deadlines and more")}
      ${canUse("people") ? row2("pxOpenApp", "People", "Teachers, doctors, sitters, who can pick up", "people") : ""}
      ${canUse("papers") ? row2("pxOpenApp", "Papers and emergency binder", "Where everything is, if something happens", "papers") : ""}
    </div></section>
    <section class="sec"><div class="list">
      ${row2("pxPlans", "Your plan", t.active ? `Free trial \u2014 ${t.left} days left` : "Plans, purchases and restore")}
      ${row2("pxShare", "Share links and social cards", "Wishlists for grandparents, story images")}
      ${row2("pxSettings", "Settings", "Notifications, import, style, privacy, your data")}
    </div></section>`;
  }
  function quickExtras() {
    const q3 = [...trackerQuick()];
    const R = recommended();
    const uses = (k) => R.includes(k);
    if (canUse("student") && (PX().st || {}).classes && PX().st.classes.length) q3.push(["pxStTask", "", "\u{1F392} Assignment"]);
    if (canUse("teacher") && (PX().tc || {}).periods && PX().tc.periods.length) q3.push(["pxTcTodo", "", "\u{1F34E} To-do"]);
    if (canUse("school") && (uses("school") || (PX().sdl || []).length) && PX().members.some((m) => m.role === "kid")) q3.push(["pxSDl", "", "\u{1F3EB} School deadline"]);
    if (canUse("health") && (uses("health") || (PX().health || []).length)) q3.push(["tab", "health", "\u{1FA7A} Health"]);
    q3.push(["pxCount", "", "\u23F3 Countdown"]);
    return q3.slice(0, 8).map(([a, id2, l]) => `<button class="btn sm" data-act="${a}" ${id2 ? `data-id="${esc(id2)}"` : ""}>${l}</button>`).join("");
  }
  function applyLayout() {
    const p = PX();
    if (p.layout >= 2) return;
    const E = H().ecoCfg();
    const bar2 = ["today", "home", "apps", "proj", "household"];
    E.order = [...bar2, ...E.order.filter((k) => !bar2.includes(k))];
    E.hidden = E.order.filter((k) => !bar2.includes(k));
    E.home = "today";
    p.layout = 2;
    commit();
    if (H().ui.tab === "home" || !H().ui.tab) H().A.tab("today");
  }
  function registerToday() {
    const H0 = H();
    Object.assign(H0.ICONSET, { sunrise: H0.ICONSET.sunrise || "M3 18h18M6 14a6 6 0 0 1 12 0M12 4v3M4.9 8.9l2 2M19.1 8.9l-2 2", house: H0.ICONSET.house || "M4 11l8-7 8 7v9H4zM10 20v-6h4v6" });
    for (const d of [{ k: "today", name: "Today", icon: "sunrise", view: vToday }, { k: "household", name: "Household", icon: "house", view: vHousehold }]) if (!H0.MODX.some((m) => m.k === d.k)) H0.MODX.push({ ...d, title: d.name, on: false });
    window.__plusQuick = () => {
      try {
        return quickExtras();
      } catch (e) {
        return "";
      }
    };
  }

  // src/plus/split.js
  var M = { save: "ov", spend: "spend", income: "inc", savings: "save", debt: "debt", mortgage: "mtg", tx: "tx" };
  var L = { life: "list", reading: "read", memories: "mem", year: "year" };
  var LEG = { plan: "ov", bills: "spend", subs: "spend", exp: "spend", goals: "ov" };
  var appFor = (map, sub) => Object.keys(map).find((k) => map[k] === sub);
  var MONEY_APPS = Object.keys(M);
  var LIFE_APPS = Object.keys(L);
  function registerSplit() {
    const H0 = H();
    window.__splitM = M;
    window.__splitL = L;
    Object.assign(H0.ICONSET, {
      receipt: H0.ICONSET.receipt || "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h4",
      trend: H0.ICONSET.trend || "M3 17l6-6 4 4 8-8M15 7h6v6",
      piggy: H0.ICONSET.piggy || "M5 11a7 6 0 0 1 13-2h2v4l-2 1-1 4h-3v-2h-4v2H7l-1-4a6 6 0 0 1-1-3zM15 9h.01",
      debt: H0.ICONSET.debt || "M3 7h18v10H3zM3 11h18M7 15h3",
      mortgage: H0.ICONSET.mortgage || "M4 11l8-7 8 7v9H4zM10 15h4M12 13v4",
      txlist: H0.ICONSET.txlist || "M4 6h16M4 12h16M4 18h10M18 16l2 2-2 2",
      camera: H0.ICONSET.camera || "M4 8h4l2-3h4l2 3h4v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"
    });
    const money2 = [["spend", "Spending", "receipt"], ["income", "Income", "trend"], ["savings", "Savings", "piggy"], ["debt", "Debt", "debt"], ["mortgage", "Mortgage", "mortgage"], ["tx", "Transactions", "txlist"]];
    const life = [["reading", "Reading", "book"], ["memories", "Memories", "camera"], ["year", "Our Year", "star"]];
    H0.ICONSET.gift = H0.ICONSET.gift || "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-4-6-1s6 1 6 1zM12 7c2-4 6-4 6-1s-6 1-6 1z";
    if (!H0.MODX.some((m) => m.k === "gifts")) H0.MODX.push({ k: "gifts", name: "Gifts", icon: "gift", view: () => H().vDates(), title: "Gifts", on: false });
    for (const [k, name, icon] of money2.filter(([k2]) => !LAUNCH.hiddenCore.includes(k2))) if (!H0.MODX.some((m) => m.k === k)) H0.MODX.push({ k, name, icon, view: () => H().vMoney(), title: name, on: false });
    for (const [k, name, icon] of life) if (!H0.MODX.some((m) => m.k === k)) H0.MODX.push({ k, name, icon, view: () => H().vLife(), title: name, on: false });
    const A = H0.A;
    act("msub", (id2) => {
      const ui = H().ui;
      if (id2 === "bills" || id2 === "subs" || id2 === "exp") ui.sp = id2;
      if (id2 === "goals") ui.ovGoals = 1;
      const s2 = LEG[id2] || id2;
      A.tab(appFor(M, s2) || "save");
    });
    act("lsub", (k) => A.tab(appFor(L, k) || "life"));
    const dsub0 = A.dsub;
    act("dsub", (id2) => {
      if (id2 === "gifts") A.tab("gifts");
      else dsub0(id2);
    });
    act("lgo", (k) => {
      H().closeForm();
      A.tab(appFor(L, k) || "life");
    });
    const p = PX();
    if (!p.splitNamed) {
      const E = H0.ecoCfg();
      if (!E.names.life) E.names.life = "Life List";
      p.splitNamed = 1;
      commit();
    }
  }

  // src/plus/apps.js
  var CORE_GROUPS = [["Everyday", ["home", "proj", "meals", "fit", "gifts", "count", "checklists", "helpers"].filter((k) => !LAUNCH.hiddenCore.includes(k))], ["Money", ["save", "spend", "income", "savings", "debt", "mortgage", "tx"].filter((k) => !LAUNCH.hiddenCore.includes(k))], ["My Life", ["life", "reading", "memories", "year"]]];
  var BASE = ["home", "life", "save", "meals", "fit", "proj"];
  var COLOR = { home: "#0f4c5c", life: "#6a4c93", save: "#2a9d8f", meals: "#e76f51", fit: "#3a86ff", proj: "#577590", accounts: "#1b7f5f", invest: "#264653", rentals: "#8d6e63", subs: "#c2185b", chores: "#f4a261", health: "#d62828", coparent: "#7b2cbf", care: "#e5989b", pets: "#bc6c25", upkeep: "#606c38", cars: "#33415c", trips: "#0096c7", journal: "#b5838d", track: "#ef476f", papers: "#5a6c7d", school: "#118ab2", student: "#3a86ff", teacher: "#c1121f", gifts: "#d81159", spend: "#e76f51", income: "#2a9d8f", savings: "#43aa8b", debt: "#9d0208", mortgage: "#6d597a", tx: "#577590", reading: "#8338ec", memories: "#ff8fab", year: "#f4a261", people: "#4361ee", supplies: "#7f5539", grow: "#52b788", teen: "#f72585", vault: "#343a40", count: "#ff9f1c", checklists: "#2ec4b6", helpers: "#e5383b" };
  var ALL_GROUPS = [["Family", ["track", "health", "papers", "people", "school", "grow", "teen", "chores", "coparent", "care", "pets"]], ["Money", ["accounts", "invest", "subs", "rentals"]], ["Home and life", ["upkeep", "supplies", "cars", "trips", "journal"]], ["Students and teachers", ["student", "teacher"]], ["Private", ["vault"]]];
  var GROUPS2 = ALL_GROUPS.map(([g, ks]) => [g, ks.filter(offered)]).filter(([, ks]) => ks.length);
  var pack = (k) => PACKS.find((p) => p.k === k);
  var svg2 = (k) => {
    let path = "";
    try {
      const E = H().ecoCfg();
      const n2 = E.icons[k] || { home: "calendar", life: "star", save: "money", meals: "fork", fit: "fitness", proj: "list" }[k] || (H().MODX.find((m) => m.k === k) || {}).icon || "box";
      path = H().ICONSET[n2] || H().ICONSET.box;
    } catch (e) {
    }
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  };
  function badge(k) {
    try {
      if (k === "chores") return choresLeftToday();
      const multi = { health: ["hl|", "med|", "vax|", "auth|"], supplies: ["sup|"], grow: ["size|"], teen: ["sch|", "agr|"], track: ["tf|"], papers: ["doc|"], school: ["sdl|", "iep|", "col|"], student: ["stt|", "stx|"], teacher: ["tct|", "tcc|", "tcw|"] };
      if (multi[k]) return aheadItems().filter((x) => multi[k].some((pre) => x.key.startsWith(pre))).length;
      const map = { rentals: "rent|", pets: "pet|", cars: "car|", subs: "sub|", health: "hl|", trips: "trip|", coparent: "cp|", upkeep: "up|" };
      if (k === "upkeep") return aheadItems().filter((x) => x.key.startsWith("up|") || x.key.startsWith("hbw|")).length;
      if (map[k]) return aheadItems().filter((x) => x.key.startsWith(map[k]) || k === "cars" && x.key.startsWith("svc|")).length;
    } catch (e) {
    }
    return 0;
  }
  var tile = (k, label, locked6) => {
    const b = locked6 ? 0 : badge(k);
    return `<button class="pxapp" data-act="${locked6 ? "pxStoreItem" : "pxOpenApp"}" data-id="${k}" aria-label="${esc(label)}${b ? ", " + b + " need attention" : ""}${locked6 ? ", not unlocked" : ""}"><span class="ic ${locked6 ? "lock" : ""}" style="background:${COLOR[k] || "#0f4c5c"}">${svg2(k)}${b ? `<em>${b > 9 ? "9+" : b}</em>` : ""}${locked6 ? '<i aria-hidden="true">\uFF0B</i>' : ""}</span><span class="lb">${esc(label)}</span></button>`;
  };
  function vApps() {
    const E = H().ecoCfg();
    const t = trialInfo();
    const rec = recommended().filter((k) => !(k === "vault" && vaultHidden()));
    const mine = PACKS.filter((p) => canUse(p.k) && !rec.includes(p.k) && !(p.k === "vault" && vaultHidden())), more = PACKS.filter((p) => !canUse(p.k) && !rec.includes(p.k));
    const has = (k) => BASE.includes(k) || H().MODX.some((m) => m.k === k);
    const coreHTML = CORE_GROUPS.map(([g, ks]) => {
      const T2 = ks.filter((k) => has(k) && !rec.includes(k));
      return T2.length ? `<h3 class="pxgh">${esc(g)}</h3><div class="pxgrid">${T2.map((k) => tile(k, H().modName(k))).join("")}</div>` : "";
    }).join("");
    return `<section class="pxhome"><div class="sh"><span class="sub">Tap an app to open it</span><button class="btn sm pri" data-act="pxStore">Add-ons</button></div>
    ${t.active && !mine.every((p) => hasPack(p.k)) ? `<p class="sub">Every app is free during your trial \u2014 ${t.left} days left.</p>` : ""}
    ${rec.length ? `<div class="sh pxgh"><h3>Picked for you</h3><button class="btn link sm" data-act="pxForYou">Why these?</button></div><div class="pxgrid">${rec.map((k) => tile(k, H().modName(k), !canUse(k))).join("")}</div>` : LAUNCH.profile === false ? "" : `<button class="card pxfamcta" data-act="pxFamily"><b>Who\u2019s using this?</b><span class="sub">Couples, homeowners, gym regulars and more \u2014 tell us and we\u2019ll set up the right apps for you.</span></button>`}
    ${coreHTML}
    ${mine.length ? `<h3 class="pxgh">Add-ons</h3><div class="pxgrid">${mine.map((p) => tile(p.k, H().modName(p.k))).join("")}</div>` : ""}
    ${more.length ? `<h3 class="pxgh">Get more</h3><div class="pxgrid">${more.map((p) => tile(p.k, H().modName(p.k), true)).join("")}</div>` : ""}
    <div class="row" style="margin-top:18px"><button class="btn sm" data-act="ecoOpen">Choose what\u2019s in the bottom bar</button></div></section>`;
  }
  async function storeSheet() {
    const prices = {};
    for (const p of PACKS) prices[p.k] = p.y ? await priceOf(p.y.id, p.y.price) + "/yr" : await priceOf(p.id, p.price);
    const t = trialInfo();
    const E = H().ecoCfg();
    sheet(`<h2>Add-ons</h2><p class="sub" style="margin:4px 0 6px">Add the apps your family needs. ${t.active ? `All free during your trial (${t.left} days left).` : ""} Every app is included in Household Complete.</p><button class="btn sm" data-act="pxPlans">See Household Complete</button>
    ${(recommended().length ? [["Picked for you", recommended()], ...GROUPS2.map(([g, ks]) => [g, ks.filter((k) => !recommended().includes(k))]).filter(([, ks]) => ks.length)] : GROUPS2).map(([g, ks]) => `<h3 class="pxgh">${esc(g)}</h3><div class="list">${ks.map((k) => {
      const p = pack(k);
      if (!p) return "";
      const own = hasPack(k), use = canUse(k);
      return `<div class="item pxstorerow"><span class="ic" style="background:${COLOR[k]}">${svg2(k)}</span><span class="grow"><b>${esc(p.name)}</b><span class="sub" style="display:block">${esc(p.blurb)}</span></span><span class="pxstorebtn">${use ? `<button class="btn sm pri" data-act="pxOpenApp" data-id="${k}">Open</button>` : ""}${own ? '<span class="tag">Owned</span>' : `<button class="btn sm" data-act="pxBuy" data-id="${p.y ? p.y.id : p.id}">${esc(prices[k])}</button>`}</span></div>`;
    }).join("")}</div>`).join("")}`, "Add-ons");
  }
  function storeItem(k) {
    const p = pack(k);
    if (!p) return;
    sheet(`<div class="pxstorehead"><span class="ic big" style="background:${COLOR[k]}">${svg2(k)}</span><div><h2>${esc(p.name)}</h2><p class="sub">${esc(p.blurb)}</p></div></div>
    <div class="row" style="margin-top:14px">${p.y ? `<button class="btn pri" data-act="pxBuy" data-id="${p.y.id}">${esc(p.y.price)} / year</button><button class="btn" data-act="pxBuy" data-id="${p.m.id}">${esc(p.m.price)} / month</button>` : `<button class="btn pri" data-act="pxBuy" data-id="${p.id}">Get it \xB7 ${esc(p.price)}</button>`}<button class="btn" data-act="pxPlans">Or get every app</button></div>
    <p class="sub small" style="margin-top:10px">${p.y ? "Subscription \u2014 cancel any time." : "Buy once, keep forever."} Included in Household Complete.</p>`, p.name);
  }
  function appBar(tab) {
    if (!PACKS.some((p) => p.k === tab) && !FREE_APPS.includes(tab)) return "";
    const E = H().ecoCfg(), pinned = !E.hidden.includes(tab);
    return `<div class="pxappbar" style="justify-content:flex-end"><button class="btn link sm" data-act="pxPin" data-id="${tab}">${pinned ? "Remove from bottom bar" : "Add to bottom bar"}</button></div>`;
  }
  function registerApps() {
    const H0 = H();
    H0.ICONSET.grid = H0.ICONSET.grid || "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z";
    if (!H0.MODX.some((m) => m.k === "apps")) H0.MODX.push({ k: "apps", name: "Apps", icon: "grid", view: vApps, title: "Apps", on: true });
    const p = PX();
    if (!p.appsAdded) {
      const E = H0.ecoCfg();
      E.hidden = E.hidden.filter((k) => k !== "apps");
      p.appsAdded = 1;
      commit();
    }
    act("pxOpenApp", (k) => {
      close();
      H().A.tab(k);
    });
    act("pxOpenVault", () => {
      close();
      H().A.tab("vault");
    });
    act("pxStore", () => storeSheet());
    act("pxStoreItem", (k) => storeItem(k));
    act("pxPin", (k) => {
      const E = H().ecoCfg();
      if (E.hidden.includes(k)) {
        E.hidden = E.hidden.filter((x) => x !== k);
        toast("Added to your bottom bar");
      } else {
        E.hidden.push(k);
        toast("Removed from the bottom bar \u2014 it\u2019s still in Apps");
      }
      commit();
    });
  }

  // src/plus/ai.js
  var aiConfigured = () => !!(config_default.SUPABASE_URL && config_default.SUPABASE_ANON_KEY);
  var b64 = (blob) => new Promise((res, rej) => {
    const f3 = new FileReader();
    f3.onload = () => res(String(f3.result));
    f3.onerror = rej;
    f3.readAsDataURL(blob);
  });
  function extractJSON(t) {
    const s2 = String(t || "").replace(/```(?:json)?/gi, "");
    const a = s2.indexOf("{"), b = s2.lastIndexOf("}");
    if (a < 0 || b < a) throw new Error("no json");
    return JSON.parse(s2.slice(a, b + 1));
  }
  async function call(prompt, opts = {}) {
    if (!isPlus()) {
      setTimeout(() => plansSheet("Magic Import (reading photos and screenshots) is part of Household Plus."), 350);
      const e = new Error("Household Plus needed");
      e.code = "needplus";
      throw e;
    }
    const images = [];
    for (const im of (opts.images || []).slice(0, 8)) {
      const url = await b64(im);
      const [head, data] = url.split(",");
      images.push({ type: (/data:([^;]+)/.exec(head) || [])[1] || "image/jpeg", data });
    }
    const r = await fetch(`${config_default.SUPABASE_URL}/functions/v1/ai-read`, {
      method: "POST",
      headers: { apikey: config_default.SUPABASE_ANON_KEY, Authorization: "Bearer " + config_default.SUPABASE_ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: String(prompt).slice(0, 12e3), images, user: userId(), trialStart: PX().trialStart || "", tier: opts.modelTier || "default" })
    });
    const j = await r.json().catch(() => ({}));
    if (r.status === 402) {
      setTimeout(() => plansSheet(j.error || "Magic Import is part of Household Plus."), 350);
      throw Object.assign(new Error("needplus"), { code: "needplus" });
    }
    if (r.status === 429) {
      setTimeout(() => window.__hub.openSheet(`<h2>Monthly limit reached</h2><p class="sub" style="margin-top:6px">${j.error || "You\u2019ve used this month\u2019s Magic Import reads. It resets on the 1st."}</p>`, "Limit"), 350);
      throw Object.assign(new Error("limit"), { code: "rate_limited" });
    }
    if (!r.ok) throw new Error(j.error || "read failed");
    return j.text || "";
  }
  function sampleCapability() {
    const fn = async (prompt, opts) => ({ text: await call(prompt, opts) });
    fn.json = async (prompt, opts) => extractJSON(await call(prompt + "\n\nReply with JSON only.", opts));
    return fn;
  }

  // src/plus/settings.js
  var VERSION = "1.1.0";
  var row = (a, t, sub, extra2 = "") => `<button class="item pxset" data-act="${a}"><span class="grow"><b>${t}</b>${sub ? `<span class="sub" style="display:block">${sub}</span>` : ""}</span>${extra2}<span aria-hidden="true">\u203A</span></button>`;
  async function settingsSheet() {
    const e = entitlements(), t = trialInfo(), st2 = steps(), done = st2.filter((x) => x.done).length;
    const plan = e.complete ? "Household Complete" : e.plus ? "Household Plus" : t.active ? `Free trial of Plus \xB7 ${t.left} days left` : "Free";
    const shared = (window.__hubIdentity && window.__hubIdentity().mode) === "shared";
    const n2 = notifPrefs();
    const code = await inviteCode();
    const film = await local("filming", false);
    sheet(`<h2>Settings</h2>
    <h3 class="pxgh">Your plan</h3><div class="list">${row("pxPlans", esc(plan), paid() ? "Thank you! Manage or restore your purchases here." : "See what Plus and Complete add", "")}${row("pxPacks", "Add-ons", `${PACKS.length} add-on app${PACKS.length === 1 ? "" : "s"}`)}</div>
    <h3 class="pxgh">Household</h3><div class="list">${row("pxOpenVault", "Private Vault", "Locked, on this phone only")}${LAUNCH.profile === false ? "" : row("pxFamily", "Who\u2019s using this", PX().profile && PX().profile.types.length ? PX().profile.types.length + " picked \u2014 your apps and setup" : "Families, students, teachers, gym \u2014 set it up for you")}${row("pxSetMembers", "People in your home", PX().members.map((m) => esc(m.name)).join(", ") || "Add names")}${row("hubShare", "Household sharing", shared ? "On \u2014 everyone sees the same Hub" : "Off \u2014 just this phone")}${row("pxOwners", "Who handles what", "Share the mental load")}${row("pxInfo", "Household info", "Contacts, doctors, school, where things are")}${row("pxHandover", "Handover guide", "One document for a sick day, trip or sitter")}</div>
    <h3 class="pxgh">Getting started</h3><div class="list">${row("pxSetup", "Set up again", "Your name, your tabs and a head start")}${row("pxImport", "Import", "Calendars, calendar links, bills, birthdays")}</div>
    <h3 class="pxgh">Make it yours</h3><div class="list">${row("ecoOpen", "Customize my ecosystem", "Sections, names, icons, order")}${row("style", "Handwriting and style", "Fonts, colors and how entries look")}${row("pxNotif", "Notifications", n2.on ? `Morning brief ${n2.brief ? "at " + n2.briefAt : "off"}` : "Off")}${row("remList", "Reminders, medication and routines", "")}${row("ctxSet", "Heads-up on the calendar", "")}${row("pxYearly", "Yearly things to remember", "Renewals and once-a-year jobs")}</div>
    <h3 class="pxgh">Share and grow</h3><div class="list">${row("pxShare", "Share links and social cards", "Wishlists for grandparents, story images")}${row("pxInvite", "Invite friends", "Your code: " + esc(code))}${row("pxCreator", "Creator code", PX().creator ? "Using " + esc(PX().creator) : "Heard about us from a creator?")}${row("pxFilm", "Filming mode", film ? "On \u2014 amounts and names are blurred" : "Blur money and names while you record your screen")}${config_default.SITE_URL ? `<a class="item pxset" href="${esc(config_default.SITE_URL.replace(/\/$/, ""))}/creators.html" target="_blank" rel="noopener"><span class="grow"><b>Become a Household Hub creator</b><span class="sub" style="display:block">Earn a share of every subscription you bring in</span></span><span aria-hidden="true">\u203A</span></a>` : ""}</div>
    <h3 class="pxgh">Your data</h3><div class="list">${row("dataSheet2", "Backup and restore", "Download or restore a copy of everything")}${row("pxWipe", "Delete everything on this phone", "Start over on this device")}</div>
    <h3 class="pxgh">Help</h3><div class="list">${config_default.SUPPORT_EMAIL ? `<a class="item pxset" href="mailto:${esc(config_default.SUPPORT_EMAIL)}?subject=Household%20Hub%20help%20(v${VERSION})"><span class="grow"><b>Contact support</b><span class="sub" style="display:block">${esc(config_default.SUPPORT_EMAIL)}</span></span><span aria-hidden="true">\u203A</span></a>` : ""}${config_default.PRIVACY_URL ? `<a class="item pxset" href="${esc(config_default.PRIVACY_URL)}" target="_blank" rel="noopener"><span class="grow"><b>Privacy policy</b></span><span aria-hidden="true">\u203A</span></a>` : ""}${config_default.TERMS_URL ? `<a class="item pxset" href="${esc(config_default.TERMS_URL)}" target="_blank" rel="noopener"><span class="grow"><b>Terms of use</b></span><span aria-hidden="true">\u203A</span></a>` : ""}</div>
    <p class="sub small" style="margin-top:12px">Household Hub ${VERSION} \xB7 ${NATIVE ? PLATFORM : "web"}${TEST_MODE() ? " \xB7 purchases in TEST MODE" : ""}${aiConfigured() ? "" : " \xB7 Magic Import not connected"}</p>`, "Settings");
  }
  function registerSettingsActions() {
    act("pxSettings", () => settingsSheet());
    act("pxWipe", () => sheet(`<h2>Delete everything on this phone?</h2><p class="sub" style="margin-top:6px">This removes all Household Hub information and photos from this phone and starts over. If you share a household, other phones keep their copy \u2014 to delete it from our servers too, use Household sharing \u2192 Delete our household data first. This can\u2019t be undone.</p>`, "Delete", "Cancel", '<button class="btn del" data-act="pxWipeYes">Delete everything</button>'));
    act("pxWipeYes", () => {
      if (window.__hubWipe) window.__hubWipe();
    });
  }

  // src/plus/index.js
  function trialCard() {
    if (paid()) return "";
    const t = trialInfo();
    const p = PX();
    if (t.active && t.left <= 7) return `<section class="card pxcard pxtrial"><p><b>${t.left} day${t.left === 1 ? "" : "s"} left</b> of your free Household Plus trial.</p><button class="btn sm pri" data-act="pxPlans">Keep Plus</button></section>`;
    if (!t.active && !p.trialEndSeen) return `<section class="card pxcard pxtrial"><p><b>Your free trial has ended.</b> Everything you added is still here. Magic Import, thinking ahead and the money check-in are part of Plus.</p><div class="row"><button class="btn sm pri" data-act="pxPlans">See plans</button><button class="btn sm link" data-act="pxTrialSeen">Not now</button></div></section>`;
    return "";
  }
  function top(tab) {
    const ui = H().ui;
    lockIfAway(tab);
    if (tab === "today") {
      const h = trialCard();
      return h ? `<div class="pxtop">${h}</div>` : "";
    }
    if (tab === "meals") {
      const h = mealsCard();
      return h ? `<div class="pxtop">${h}</div>` : "";
    }
    if (tab === "fit") {
      const h = fitCard();
      return h ? `<div class="pxtop">${h}</div>` : "";
    }
    if (tab === "home" && ui.csub !== "dates") {
      const bar2 = `<div class="pxcalbar"><button class="btn link sm" data-act="pxGo" data-id="csub=dates">Birthdays &amp; dates \u203A</button><button class="btn link sm" data-act="pxLayers">What shows on my calendar</button></div>`;
      if ((PX().layout || 0) >= 2) return bar2;
      const h = countdownStrip() + trialCard() + setupCard() + aheadCard();
      return bar2 + (h ? `<div class="pxtop">${h}</div>` : "");
    }
    if (tab === "save") {
      const h = checkinCard();
      return h ? `<div class="pxtop">${h}</div>` : "";
    }
    return appBar(tab);
  }
  async function initPlus() {
    if (!window.__hub) return;
    const p = PX();
    if (!p.trialStart) {
      p.trialStart = dstr(today());
      commit();
    }
    window.__noRem = Object.keys(S2().remLog || {}).length === 0 && (!p.setup.started || p.setup.started === dstr(today()));
    registerPlanActions();
    registerImportActions();
    registerSetupActions();
    registerOnboard();
    registerHandoverActions();
    registerAheadActions();
    registerNotifActions();
    registerPacks();
    registerMoneyPacks();
    registerFamilyPacks();
    registerHouseBook();
    registerTrackers();
    registerPapers();
    registerSchool();
    registerStudent();
    registerTeacher();
    registerFamily();
    registerPeople();
    registerSupplies();
    registerGrow();
    registerTeen();
    registerVault();
    registerFree();
    registerSplit();
    registerConnect();
    registerNav();
    registerToday();
    registerApps();
    for (const m of H().MODX) if (LAUNCH.names[m.k]) m.name = LAUNCH.names[m.k];
    window.__pxMods = true;
    {
      const ui = H().ui, E = H().ecoCfg();
      if (!sessionStorage.getItem("hh-ui") && ui.tab === "home" && E.home && E.home !== "home") ui.tab = E.home;
    }
    registerShareActions();
    registerSettingsActions();
    act("pxPacks", () => storeSheet());
    act("hubShare", () => {
      H().closeForm();
      window.__hubSharing && window.__hubSharing();
    });
    act("pxTrialSeen", () => {
      PX().trialEndSeen = 1;
      commit();
    });
    window.__pxRecordAttr = recordAttribution;
    window.__plusTop = (tab) => {
      try {
        return top(tab);
      } catch (e) {
        console.error(e);
        return "";
      }
    };
    window.__plusAfterApply = () => {
      reschedule();
    };
    document.documentElement.classList.toggle("noai", !aiConfigured());
    await Promise.all([loadNotif(), initPurchases(), applyFilming()]);
    applyLayout();
    if (syncWorkouts() | syncHelperMeals()) commit();
    render();
    maybeStartSetup();
    refreshAllFeeds();
    reschedule();
    try {
      App.addListener("resume", () => {
        refreshAllFeeds();
        refreshHelpers();
        reschedule();
        render();
      });
    } catch (e) {
    }
    window.__pxReady = true;
  }

  // src/demo.js
  var D = (n2) => {
    const d = /* @__PURE__ */ new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + n2);
    return d;
  };
  var ds = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  var n = 0;
  var id = (p) => `demo_${p}_${++n}`;
  var RECIPES = [
    ["Sheet-pan chicken fajitas", 4, ["1.5 lb chicken breast", "3 bell peppers", "1 onion", "2 tbsp olive oil", "1 packet fajita seasoning", "8 flour tortillas", "1 cup sour cream"]],
    ["Turkey chili", 6, ["1 lb ground turkey", "1 onion", "2 cans kidney beans", "1 can crushed tomatoes", "2 tbsp chili powder", "1 cup shredded cheddar cheese"]],
    ["Lemon garlic salmon with rice", 4, ["4 salmon fillets", "2 lemons", "4 cloves garlic", "2 cups rice", "1 bunch asparagus", "2 tbsp butter"]],
    ["Spaghetti and meatballs", 4, ["1 lb spaghetti", "1 lb frozen meatballs", "1 jar marinara sauce", "1/2 cup parmesan cheese", "1 bag salad mix"]],
    ["Chicken Caesar wraps", 4, ["1 rotisserie chicken", "1 head romaine lettuce", "1/2 cup Caesar dressing", "4 large tortillas", "1/2 cup parmesan cheese"]],
    ["Breakfast for dinner", 4, ["8 eggs", "1 lb bacon", "1 box pancake mix", "1 cup maple syrup", "2 cups berries"]]
  ];
  function seedDemo() {
    const H3 = window.__hub;
    if (!H3) return false;
    const S3 = H3.S;
    S3.px = S3.px || {};
    const p = S3.px;
    if (p.demoSeeded) return false;
    const today2 = D(0);
    p.members = [{ id: "m1", name: "Sam", role: "adult", color: "#0f4c5c" }, { id: "m2", name: "Alex", role: "adult", color: "#e76f51" }];
    p.setup = { ...p.setup || {}, started: ds(today2) };
    const lastFri = D(-((today2.getDay() + 2) % 7));
    S3.income = [
      { id: id("inc"), who: "Sam", name: "Northside Dental", amt: 2140, freq: "biweekly", anchor: ds(lastFri), cal: true },
      { id: id("inc"), who: "Alex", name: "City Library", amt: 1685, freq: "biweekly", anchor: ds(D(-((today2.getDay() + 9) % 14))), cal: true }
    ];
    const BILL = { Mortgage: [1650, 1], Electric: [142, 12], Water: [58, 18], Gas: [46, 20], Internet: [70, 8], "Cell Phones": [115, 22], Insurance: [184, 5], "Car Payments": [389, 15] };
    S3.bills = (S3.bills || []).filter((b) => b.name !== "Child Care");
    for (const b of S3.bills) if (BILL[b.name] && (b.kind || "bill") === "bill") {
      b.amt = BILL[b.name][0];
      b.day = BILL[b.name][1];
      b.name = b.name === "Mortgage" ? "Rent or mortgage" : b.name;
    }
    S3.bank = { bal: 3850, asof: ds(today2) };
    for (const a of S3.accounts || []) {
      if (a.type === "checking") {
        a.bal = 3850;
        a.asof = ds(today2);
        a.status = "confirmed";
      }
      if (a.type === "savings") {
        a.bal = 6200;
        a.asof = ds(today2);
        a.status = "confirmed";
      }
    }
    for (const k of S3.buckets || []) {
      if (/christmas/i.test(k.name)) {
        k.cur = 340;
        k.goal = 600;
      } else if (/vacation/i.test(k.name)) {
        k.cur = 900;
        k.goal = 2500;
      }
    }
    const ev = (title, d, kind = "Event", extra2 = {}) => S3.events.push({ id: id("ev"), kind, rep: "none", m: d.getMonth() + 1, d: d.getDate(), y: "", sy: d.getFullYear(), title, until: "", len: 1, note: "", ink: "", hl: "", mk: "", font: "", ...extra2 });
    ev("Grocery pickup 5:30", D(0));
    ev("Dentist \u2014 Alex", D(2), "Appointment");
    ev("Date night", D(4));
    ev("Book club", D(9), "Event", { rep: "monthly" });
    ev("Oil change", D(6), "Appointment");
    ev("Weekend at the lake", D(17), "Trip", { len: 3 });
    const bday = D(11);
    ev("Alex", bday, "Birthday", { rep: "yearly", y: 1991, sy: "" });
    const bday2 = D(24);
    ev("Mom", bday2, "Birthday", { rep: "yearly", y: 1962, sy: "" });
    S3.giftList = [{ id: id("g"), who: "Alex", eid: S3.events.find((e) => e.title === "Alex").id, text: "Pottery class for two", got: false }];
    S3.recipes = S3.recipes || [];
    for (const [name, serv, lines] of RECIPES) {
      const ings = lines.map((l) => (typeof window.parseIng === "function" ? window.parseIng(l) : null) || { id: id("ing"), q: null, q2: null, u: "", item: l, note: "", raw: l, flags: [] });
      S3.recipes.push({ id: id("r"), v: 2, name, ings, inc: [], stepL: [], serv, nutr: null, fav: name.startsWith("Turkey"), types: [], cols: [], hist: [], added: ds(today2) });
    }
    S3.plan = S3.plan || {};
    [0, 1, 2, 3, 4].forEach((i, k) => {
      const r = S3.recipes[k];
      S3.plan[ds(D(i))] = [{ id: id("pl"), rid: r.id, nm: r.name, serv: null }];
    });
    S3.goals = { cal: 2e3, p: 140, c: 180, f: 65 };
    S3.food = [
      { id: id("f"), date: ds(today2), name: "Greek yogurt and berries", rid: "", por: null, src: "manual", cal: 260, p: 22, c: 30, f: 6, plan: "" },
      { id: id("f"), date: ds(today2), name: "Chicken salad", rid: "", por: null, src: "manual", cal: 480, p: 38, c: 18, f: 26, plan: "" },
      { id: id("f"), date: ds(today2), name: "Protein shake", rid: "", por: null, src: "manual", cal: 160, p: 30, c: 5, f: 2, plan: "" }
    ];
    S3.lists = [{ id: "l1", name: "My list", items: ["Return library books", "Call the plumber about the kitchen sink", "Pick up dry cleaning", "Renew car registration", "Order air filters"].map((text, i) => ({ id: id("li"), text, done: i === 2 })) }];
    S3.projects = [
      { id: id("pj"), kind: "project", text: "Garage clean-out", note: "Donate pile, sell the old bike, new shelves", done: false },
      { id: id("pj"), kind: "project", text: "Plan the lake weekend", note: "Cabin booked. Still need groceries and a playlist.", done: false },
      { id: id("pj"), kind: "idea", text: "Paint the guest room", note: "Soft green?", done: false }
    ];
    p.trackers = p.trackers || [];
    p.tlog = p.tlog || [];
    const lifts = { id: "tr_lifts", tpl: "lifts", name: "Lifts and personal records", who: "m1", goal: "", goal2: "" };
    const body = { id: "tr_body", tpl: "body", name: "Body and progress", who: "m1", goal: "", goal2: "" };
    p.trackers.push(lifts, body);
    const log = (tr, day2, kind, f3, time = "18:00") => p.tlog.push({ id: id("t"), tr, date: ds(D(day2)), time, kind, f: f3, note: "" });
    [[-20, 135, 115], [-16, 140, 115], [-13, 145, 120], [-9, 145, 120], [-6, 150, 125], [-2, 155, 125]].forEach(([d, sq, bp]) => {
      log("tr_lifts", d, "Set", { ex: "Squat", wt: sq, reps: 5, sets: 3 });
      log("tr_lifts", d, "Set", { ex: "Bench press", wt: bp, reps: 5, sets: 3 });
    });
    [-18, -11, -4, -1].forEach((d, i) => log("tr_lifts", d, "Cardio", { ex: "Run", mins: 25 + i * 2, dist: 2.5 + i * 0.25 }, "07:00"));
    [[-21, 182.4], [-14, 181], [-7, 179.6], [0, 178.8]].forEach(([d, w]) => log("tr_body", d, "Weigh-in", { val: w }, "06:30"));
    log("tr_body", -21, "Measurements", { waist: 34.5, hips: "", chest: 41, arm: 14, thigh: "", ph: [] }, "06:35");
    log("tr_body", 0, "Measurements", { waist: 33.8, hips: "", chest: 41.5, arm: 14.25, thigh: "", ph: [] }, "06:35");
    p.subs = [
      ["Netflix", 15.49, "monthly", 6],
      ["Spotify", 11.99, "monthly", 13],
      ["Amazon Prime", 139, "yearly", 40],
      ["iCloud storage", 2.99, "monthly", 20],
      ["Gym membership", 40, "monthly", 3]
    ].map(([name, amt, cycle, next]) => ({ id: id("sub"), name, amt, cycle, next: ds(D(next)), who: "", card: "", review: name === "Netflix", cancelled: false, tobills: false }));
    for (const r of S3.routines || []) r.items = (r.items || []).filter((it2) => it2.t !== "meds");
    try {
      const E = H3.ecoCfg();
      const first = ["today", "home", "save", "meals", "apps"];
      E.order = [...first, ...E.order.filter((k) => !first.includes(k))];
      E.hidden = (E.hidden || []).filter((k) => !first.includes(k));
      E.home = "today";
    } catch (e) {
    }
    p.setup.hidden = 1;
    p.demoSeeded = 1;
    H3.commit();
    return true;
  }

  // src/native.js
  var NATIVE2 = Capacitor.isNativePlatform();
  var CLOUD2 = !!(config_default.SUPABASE_URL && config_default.SUPABASE_ANON_KEY);
  var K_CFG = "hh.cfg";
  var K_DOC = "hh.doc";
  var clone = (o) => JSON.parse(JSON.stringify(o));
  var rid = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  var cfg = { mode: "", code: "", photoKey: "" };
  var doc = { data: {}, rev: 0, base: {}, dirty: false };
  var seq = 0;
  var pushing = false;
  var pushTimer = null;
  var lastErr = "";
  async function readJSON(k, d) {
    try {
      const { value } = await Preferences.get({ key: k });
      return value ? JSON.parse(value) : d;
    } catch (e) {
      return d;
    }
  }
  var writeJSON = (k, v) => Preferences.set({ key: k, value: JSON.stringify(v) });
  var persistDoc = () => writeJSON(K_DOC, doc);
  var persistCfg = () => writeJSON(K_CFG, cfg);
  var H2 = () => ({ apikey: config_default.SUPABASE_ANON_KEY, Authorization: "Bearer " + config_default.SUPABASE_ANON_KEY });
  async function rpc2(fn, args) {
    const r = await fetch(`${config_default.SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { ...H2(), "Content-Type": "application/json" }, body: JSON.stringify(args) });
    if (!r.ok) throw new Error(fn + " " + r.status + " " + (await r.text()).slice(0, 200));
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  }
  var normCode = (s2) => String(s2 || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/(.{4})(?=.)/g, "$1-");
  function newCode() {
    const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    const b = crypto.getRandomValues(new Uint8Array(12));
    return normCode([...b].map((x) => A[x % A.length]).join(""));
  }
  function blobBase() {
    if (cfg.mode === "shared" && CLOUD2) return `${config_default.SUPABASE_URL}/storage/v1/object/public/photos/${cfg.photoKey}/`;
    return window.__localPhotoBase || "";
  }
  async function setLocalPhotoBase() {
    if (!NATIVE2) return;
    try {
      await Filesystem.mkdir({ path: "photos", directory: Directory.Data, recursive: true });
    } catch (e) {
    }
    const { uri } = await Filesystem.getUri({ path: "photos", directory: Directory.Data });
    window.__localPhotoBase = Capacitor.convertFileSrc(uri) + "/";
  }
  var b642 = (blob) => new Promise((res, rej) => {
    const f3 = new FileReader();
    f3.onload = () => res(String(f3.result).split(",")[1]);
    f3.onerror = rej;
    f3.readAsDataURL(blob);
  });
  async function cloudPut(id2, blob) {
    const r = await fetch(`${config_default.SUPABASE_URL}/storage/v1/object/photos/${cfg.photoKey}/${id2}`, { method: "POST", headers: { ...H2(), "Content-Type": blob.type || "image/jpeg", "cache-control": "31536000" }, body: blob });
    if (!r.ok) throw new Error("upload " + r.status);
  }
  async function savePhoto(blob, id2) {
    id2 = id2 || rid();
    if (NATIVE2) await Filesystem.writeFile({ path: "photos/" + id2, directory: Directory.Data, data: await b642(blob), recursive: true });
    if (cfg.mode === "shared") await cloudPut(id2, blob);
    return id2;
  }
  async function uploadLocalPhotosToCloud() {
    if (!NATIVE2) return;
    let files = [];
    try {
      files = (await Filesystem.readdir({ path: "photos", directory: Directory.Data })).files;
    } catch (e) {
    }
    for (const f3 of files) {
      try {
        const { data } = await Filesystem.readFile({ path: "photos/" + f3.name, directory: Directory.Data });
        const blob = await (await fetch("data:image/jpeg;base64," + data)).blob();
        await cloudPut(f3.name, blob);
      } catch (e) {
      }
    }
  }
  async function deleteCloudPhotos() {
    for (let i = 0; i < 50; i++) {
      const r = await fetch(`${config_default.SUPABASE_URL}/storage/v1/object/list/photos`, { method: "POST", headers: { ...H2(), "Content-Type": "application/json" }, body: JSON.stringify({ prefix: cfg.photoKey + "/", limit: 1e3 }) });
      if (!r.ok) throw new Error("list " + r.status);
      const L2 = await r.json();
      if (!L2.length) return;
      const d = await fetch(`${config_default.SUPABASE_URL}/storage/v1/object/photos`, { method: "DELETE", headers: { ...H2(), "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: L2.map((f3) => cfg.photoKey + "/" + f3.name) }) });
      if (!d.ok) throw new Error("delete " + d.status);
    }
  }
  async function absorbPhotos(S3) {
    if (!S3 || !S3._photos) return;
    const P14 = S3._photos;
    delete S3._photos;
    for (const id2 in P14) {
      try {
        const blob = await (await fetch("data:image/jpeg;base64," + P14[id2])).blob();
        await savePhoto(blob, id2);
      } catch (e) {
      }
    }
    window.BLOBU = blobBase();
    try {
      window.__hubRender && window.__hubRender();
    } catch (e) {
    }
  }
  function applyToApp(data) {
    const busy = window.__hubBusy && window.__hubBusy();
    if (busy) {
      setTimeout(() => applyToApp(doc.data), 2e3);
      return;
    }
    try {
      window.__hubApply && window.__hubApply(clone(data));
    } catch (e) {
      console.error(e);
    }
  }
  function schedulePush(ms) {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(push, ms ?? 300);
  }
  async function push() {
    if (cfg.mode !== "shared" || !CLOUD2 || !doc.dirty) return;
    if (pushing) return schedulePush(1e3);
    pushing = true;
    const mySeq = seq;
    const sent = clone(doc.data);
    try {
      const r = await rpc2("hh_put", { p_code: cfg.code, p_data: sent, p_rev: doc.rev });
      if (r && r.ok) {
        doc.rev = r.rev;
        doc.base = sent;
        if (seq === mySeq) doc.dirty = false;
        lastErr = "";
      } else if (r && r.missing) {
        lastErr = "This household was deleted.";
        cfg = { mode: "local", code: "", photoKey: "" };
        await persistCfg();
        window.BLOBU = blobBase();
      } else if (r) {
        doc.data = merge3(doc.base, doc.data, r.data);
        doc.base = r.data;
        doc.rev = r.rev;
        doc.dirty = true;
        seq++;
        await persistDoc();
        applyToApp(doc.data);
        pushing = false;
        return schedulePush(50);
      }
      await persistDoc();
    } catch (e) {
      lastErr = "Offline \u2014 will sync later";
      schedulePush(15e3);
    }
    pushing = false;
    paintSync();
    if (doc.dirty && seq !== mySeq) schedulePush(300);
  }
  async function pull() {
    if (cfg.mode !== "shared" || !CLOUD2 || pushing) return;
    try {
      const r = await rpc2("hh_get", { p_code: cfg.code });
      if (!r) {
        lastErr = "This household no longer exists.";
        return paintSync();
      }
      lastErr = "";
      if (r.rev > doc.rev) {
        if (doc.dirty) {
          doc.data = merge3(doc.base, doc.data, r.data);
          doc.dirty = true;
          seq++;
          schedulePush(50);
        } else doc.data = r.data;
        doc.base = r.data;
        doc.rev = r.rev;
        await persistDoc();
        applyToApp(doc.data);
      } else if (doc.dirty) schedulePush(50);
    } catch (e) {
      lastErr = "Offline \u2014 will sync later";
    }
    paintSync();
  }
  function paintSync() {
    const el2 = document.getElementById("hubsync");
    if (el2) {
      el2.textContent = lastErr;
      el2.hidden = !lastErr;
    }
  }
  async function saveFromApp(S3) {
    if (S3 && S3._photos) await absorbPhotos(S3);
    doc.data = clone(S3);
    doc.dirty = true;
    seq++;
    await persistDoc();
    schedulePush(300);
  }
  async function downloadFile({ filename, data }) {
    if (!NATIVE2) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
      a.download = filename;
      a.click();
      return;
    }
    const safe = filename.replace(/[^\w .-]/g, "");
    const w = await Filesystem.writeFile({ path: safe, directory: Directory.Cache, data, encoding: Encoding.UTF8 });
    await Share.share({ title: safe, files: [w.uri] });
  }
  var CLAUDE_SHIM = {
    use: async (name) => {
      if (name === "artifact") return { publish: saveFromApp };
      if (name === "assets") return { upload: async (blob) => ({ id: await savePhoto(blob) }) };
      if (name === "downloads") return { save: downloadFile };
      if (name === "sample" && aiConfigured()) return sampleCapability();
      throw Object.assign(new Error("not available"), { code: "capability_disabled" });
    }
  };
  try {
    window.claude = CLAUDE_SHIM;
  } catch (e) {
  }
  if (window.claude !== CLAUDE_SHIM) {
    try {
      Object.defineProperty(window, "claude", { value: CLAUDE_SHIM, configurable: true, writable: true });
    } catch (e) {
    }
  }
  var esc2 = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function overlay(html, closable) {
    let o = document.getElementById("hubov");
    if (!o) {
      o = document.createElement("div");
      o.id = "hubov";
      document.body.appendChild(o);
    }
    o.innerHTML = `<div class="hubcard" role="dialog" aria-modal="true">${closable ? '<button class="hubx" data-h="close" aria-label="Close">\xD7</button>' : ""}${html}</div>`;
    o.hidden = false;
    return o;
  }
  var closeOverlay = () => {
    const o = document.getElementById("hubov");
    if (o) o.hidden = true;
  };
  function choose() {
    return new Promise((resolve2) => {
      const o = overlay(`<h1>Household Hub</h1><p class="hubsub">Your family\u2019s calendar, money, meals and lists in one place.</p>
      <button class="hubbtn pri" data-h="create">Start a new household</button>
      <button class="hubbtn" data-h="join">Join my household with a code</button>
      <button class="hubbtn link" data-h="local">Use on this phone only for now</button>
      <p class="hubsub small">You can start or join a household later from Menu \u2192 Household sharing.</p>`);
      o.onclick = async (e) => {
        const a = e.target.closest("[data-h]");
        if (!a) return;
        if (a.dataset.h === "local") {
          cfg.mode = "local";
          await persistCfg();
          closeOverlay();
          resolve2();
        }
        if (a.dataset.h === "create") {
          if (await createHousehold(true)) resolve2();
        }
        if (a.dataset.h === "join") {
          joinScreen(false).then((ok) => ok && resolve2());
        }
      };
    });
  }
  async function createHousehold(first) {
    const o = overlay("<h2>Setting up your household\u2026</h2>");
    const code = newCode();
    try {
      const r = await rpc2("hh_create", { p_code: code, p_data: doc.data || {} });
      cfg = { mode: "shared", code, photoKey: r.photo_key };
      doc.rev = r.rev;
      doc.base = clone(doc.data);
      doc.dirty = false;
      await persistCfg();
      await persistDoc();
      await uploadLocalPhotosToCloud();
      window.BLOBU = blobBase();
      showCode(first);
      return true;
    } catch (e) {
      overlay(`<h2>Couldn\u2019t reach the internet</h2><p class="hubsub">Check your connection and try again.</p><button class="hubbtn pri" data-h="retry">Try again</button><button class="hubbtn link" data-h="back">Back</button>`).onclick = (e2) => {
        const a = e2.target.closest("[data-h]");
        if (!a) return;
        if (a.dataset.h === "retry") createHousehold(first);
        else first ? choose() : sharingScreen();
      };
      return false;
    }
  }
  function showCode(first) {
    overlay(`<h2>Your household code</h2><p class="hubsub">Anyone in your home can join by entering this code in Household Hub on their phone. Keep it private \u2014 it\u2019s the key to your household\u2019s information.</p>
    <p class="hubcode">${esc2(cfg.code)}</p>
    <button class="hubbtn" data-h="share">Send the code to someone</button>
    <button class="hubbtn pri" data-h="done">${first ? "Continue" : "Done"}</button>`).onclick = async (e) => {
      const a = e.target.closest("[data-h]");
      if (!a) return;
      if (a.dataset.h === "share") {
        try {
          await Share.share({ text: `Join our Household Hub. Open the app, choose \u201CJoin my household with a code\u201D and enter: ${cfg.code}` });
        } catch (x) {
        }
      }
      if (a.dataset.h === "done") {
        closeOverlay();
        if (!first) location.reload();
      }
    };
  }
  function joinScreen(fromMenu) {
    return new Promise((resolve2) => {
      const hasData = Object.keys(doc.data || {}).length > 0;
      overlay(`<h2>Join a household</h2><p class="hubsub">Enter the code from Menu \u2192 Household sharing on the other phone.</p>
      <input id="hubcodein" autocomplete="off" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX" maxlength="16">
      ${hasData && fromMenu ? '<p class="hubsub small">What\u2019s on this phone now will be replaced by the household\u2019s information. Make a backup first if you want to keep it.</p>' : ""}
      <p class="hubsub err" id="hubjoinerr" hidden></p>
      <button class="hubbtn pri" data-h="go">Join</button><button class="hubbtn link" data-h="back">Back</button>`).onclick = async (e) => {
        const a = e.target.closest("[data-h]");
        if (!a) return;
        if (a.dataset.h === "back") {
          if (fromMenu) sharingScreen();
          else choose().then(resolve2);
          return;
        }
        const code = normCode(document.getElementById("hubcodein").value);
        const err = document.getElementById("hubjoinerr");
        if (code.replace(/-/g, "").length !== 12) {
          err.textContent = "Codes have 12 letters and numbers.";
          err.hidden = false;
          return;
        }
        a.disabled = true;
        a.textContent = "Joining\u2026";
        try {
          const r = await rpc2("hh_get", { p_code: code });
          if (!r) {
            err.textContent = "No household has that code. Check it and try again.";
            err.hidden = false;
            a.disabled = false;
            a.textContent = "Join";
            return;
          }
          cfg = { mode: "shared", code, photoKey: r.photo_key };
          doc = { data: r.data, rev: r.rev, base: clone(r.data), dirty: false };
          await persistCfg();
          await persistDoc();
          if (fromMenu) location.reload();
          else {
            closeOverlay();
            resolve2(true);
          }
        } catch (x) {
          err.textContent = "Couldn\u2019t reach the internet. Check your connection.";
          err.hidden = false;
          a.disabled = false;
          a.textContent = "Join";
        }
      };
    });
  }
  function sharingScreen() {
    if (!CLOUD2) {
      overlay('<h2>Household sharing</h2><p class="hubsub">Sharing isn\u2019t set up in this version of the app.</p>', true).onclick = (e) => e.target.closest("[data-h=close]") && closeOverlay();
      return;
    }
    const shared = cfg.mode === "shared";
    overlay(shared ? `<h2>Household sharing</h2><p class="hubsub">This phone is part of a household. Changes show up on everyone\u2019s phone.</p>
      <p class="hubcode">${esc2(cfg.code)}</p>
      <button class="hubbtn pri" data-h="share">Invite someone</button>
      <button class="hubbtn" data-h="leave">Stop sharing on this phone</button>
      <button class="hubbtn danger" data-h="delete">Delete our household data</button>
      <p class="hubsub small">${config_default.PRIVACY_URL ? `<a href="${esc2(config_default.PRIVACY_URL)}" target="_blank" rel="noopener">Privacy policy</a>` : ""}</p>` : `<h2>Household sharing</h2><p class="hubsub">Share your Hub with the people you live with. Everyone sees the same calendar, lists and budget.</p>
      <button class="hubbtn pri" data-h="create">Start a household with what\u2019s on this phone</button>
      <button class="hubbtn" data-h="join">Join a household with a code</button>
      <p class="hubsub small">${config_default.PRIVACY_URL ? `<a href="${esc2(config_default.PRIVACY_URL)}" target="_blank" rel="noopener">Privacy policy</a>` : ""}</p>`, true).onclick = async (e) => {
      const a = e.target.closest("[data-h]");
      if (!a) return;
      const h = a.dataset.h;
      if (h === "close") closeOverlay();
      if (h === "create") createHousehold(false);
      if (h === "join") joinScreen(true);
      if (h === "share") {
        try {
          await Share.share({ text: `Join our Household Hub. Open the app, choose \u201CJoin my household with a code\u201D and enter: ${cfg.code}` });
        } catch (x) {
        }
      }
      if (h === "leave") confirmScreen("Stop sharing on this phone?", "This phone keeps a copy of everything as it is now, but will no longer get or send changes. Other phones aren\u2019t affected.", "Stop sharing", async () => {
        cfg = { mode: "local", code: "", photoKey: "" };
        await persistCfg();
        location.reload();
      });
      if (h === "delete") confirmScreen("Delete everything from our servers?", "This permanently deletes your household\u2019s information and photos from the server for every phone in the household. Each phone keeps its own copy until the app is deleted. This can\u2019t be undone.", "Delete permanently", async () => {
        try {
          await deleteCloudPhotos();
          await rpc2("hh_delete", { p_code: cfg.code });
          cfg = { mode: "local", code: "", photoKey: "" };
          await persistCfg();
          location.reload();
        } catch (x) {
          overlay('<h2>Couldn\u2019t delete right now</h2><p class="hubsub">Check your internet connection and try again.</p>', true).onclick = (e2) => e2.target.closest("[data-h=close]") && closeOverlay();
        }
      });
    };
  }
  function confirmScreen(title, body, label, fn) {
    overlay(`<h2>${esc2(title)}</h2><p class="hubsub">${esc2(body)}</p><button class="hubbtn danger" data-h="yes">${esc2(label)}</button><button class="hubbtn link" data-h="no">Cancel</button>`).onclick = (e) => {
      const a = e.target.closest("[data-h]");
      if (!a) return;
      if (a.dataset.h === "yes") fn();
      else sharingScreen();
    };
  }
  window.__hubSharing = sharingScreen;
  window.__hubIdentity = () => ({ mode: cfg.mode, code: cfg.code });
  window.__hubWipe = async () => {
    try {
      if (cfg.mode === "shared") {
        cfg = { mode: "", code: "", photoKey: "" };
      }
      await Preferences.clear();
    } catch (e) {
    }
    try {
      await Filesystem.rmdir({ path: "photos", directory: Directory.Data, recursive: true });
    } catch (e) {
    }
    location.reload();
  };
  async function boot() {
    cfg = await readJSON(K_CFG, cfg);
    doc = await readJSON(K_DOC, doc);
    await setLocalPhotoBase();
    if (!CLOUD2 && !cfg.mode) {
      cfg.mode = "local";
      await persistCfg();
    }
    try {
      await SplashScreen.hide();
    } catch (e) {
    }
    if (!cfg.mode) await choose();
    if (cfg.mode === "shared") await pull();
    window.BLOBU = blobBase();
    document.getElementById("data").textContent = JSON.stringify(doc.data || {}).replace(/</g, "\\u003c");
    const src = document.getElementById("app");
    const s2 = document.createElement("script");
    s2.textContent = src.textContent;
    document.body.appendChild(s2);
    initPlus().then(() => {
      if (config_default.DEMO && seedDemo()) window.__hubRender && window.__hubRender();
    }).catch((e) => console.error("plus", e));
    const st2 = document.createElement("div");
    st2.id = "hubsync";
    st2.hidden = true;
    document.body.appendChild(st2);
    paintSync();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) pull();
      else push();
    });
    App.addListener("resume", pull);
    App.addListener("pause", push);
    setInterval(() => {
      if (!document.hidden) pull();
    }, 3e4);
    App.addListener("backButton", () => {
      const o = document.getElementById("hubov");
      if (o && !o.hidden && o.querySelector("[data-h=close]")) return closeOverlay();
      const m = document.getElementById("modal");
      if (m && !m.hidden && window.__hubClose) return window.__hubClose();
      App.minimizeApp();
    });
    document.addEventListener("click", (e) => {
      if (e.target.closest('[data-act="hubShare"]')) {
        e.stopPropagation();
        e.preventDefault();
        try {
          window.__hubClose && window.__hubClose();
        } catch (x) {
        }
        sharingScreen();
      }
    }, true);
  }
  boot();
})();
/*! Bundled license information:

@capacitor/core/dist/index.js:
  (*! Capacitor: https://capacitorjs.com/ - MIT License *)
*/
