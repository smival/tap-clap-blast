// Reads a numeric seed from the ?seed= URL parameter.
// Generates and writes back a new seed if the parameter is absent or invalid.
export class SeedService {
    static resolve(): number {
        const params = new URLSearchParams(window.location.search);
        const raw = params.get("seed");
        const parsed = raw !== null ? Number(raw) : NaN;

        if (!isNaN(parsed) && Number.isInteger(parsed)) {
            return parsed >>> 0;
        }

        const generated = Math.floor(Date.now() % 0xffffffff);
        params.set("seed", String(generated));
        const newUrl = window.location.pathname + "?" + params.toString();
        window.history.replaceState(null, "", newUrl);
        return generated >>> 0;
    }
}
