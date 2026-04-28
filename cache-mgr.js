class CacheMgr {
    static #map = new Map();

    static init() {
        this.#map = new Map();
    }

    static has(key) {
        return this.#map.has(key);
    }

    static get(key) {
        return this.#map.get(key);
    }

    static getOrThrow(key, msg = "") {
        if (!this.#map.has(key)) {
            throw new Error(msg || `Key "${key}" doesn't exist in cache`);
        }
        return this.#map.get(key);
    }

    static set(key, value) {
        this.#map.set(key, value);
    }

    static delete(key) {
        return this.#map.delete(key);
    }

    static clear() {
        this.#map.clear();
    }

    static size() {
        return this.#map.size;
    }

    static keys() {
        return Array.from(this.#map.keys());
    }

    // static async saveToFile(filepath) {
    //     const fs = require('fs').promises;
    //     const data = Object.fromEntries(this.#map);
    //     await fs.writeFile(filepath, JSON.stringify(data, null, 2));
    // }

    // static async loadFromFile(filepath) {
    //     const fs = require('fs').promises;
    //     try {
    //         const data = await fs.readFile(filepath, 'utf8');
    //         const parsed = JSON.parse(data);
    //         this.#map = new Map(Object.entries(parsed));
    //     } catch (err) {
    //         // File doesn't exist or invalid - start fresh
    //         this.#map = new Map();
    //     }
    // }

    // static enableAutoSave(filepath) {
    //     process.on('beforeExit', async () => {
    //         await this.saveToFile(filepath);
    //     });
    //
    //     process.on('SIGINT', async () => {
    //         await this.saveToFile(filepath);
    //         process.exit(0);
    //     });
    // }
}

module.exports = CacheMgr;
