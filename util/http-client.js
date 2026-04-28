class HttpClient {
    static async fetch(url, opts = {}, customOpts = {}) {
        const res = await fetch(url, opts);

        if (customOpts.redirectMeansError && res.redirected) {
            throw new Error('Unexpected redirect');
        }

        // console.log ({ res })

        if (!res.ok) {
            const err = await res.json();
            throw err;
        }

        return res;
    }
}

module.exports = HttpClient;
