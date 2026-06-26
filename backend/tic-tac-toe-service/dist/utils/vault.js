"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getJwtSecretFromVault = getJwtSecretFromVault;
async function getJwtSecretFromVault() {
    const vaultAddress = 'http://vault:8200';
    const vaultToken = 'root_token';
    const retries = 5;
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            console.log("[Vault Component] Fetching JWT secret from Vault...");
            const response = await fetch(`${vaultAddress}/v1/secret/data/jwt`, {
                method: 'GET',
                headers: {
                    'X-Vault-Token': vaultToken
                }
            });
            if (!response.ok) {
                throw new Error(`Vault returned an error: ${response.statusText}`);
            }
            const data = await response.json();
            const jwtSecret = data.data.data.secret_key;
            console.log("[Vault Component] Successfully retrieved JWT secret!");
            return jwtSecret;
        }
        catch (error) {
            console.error(`[Vault] Attempt ${attempt}/${retries} failed:`, error.message);
            if (attempt === retries) {
                console.error(`[Vault] All ${retries} attempts failed. Exiting.`);
                process.exit(1);
            }
            const delay = Math.pow(2, attempt - 1) * 1000;
            console.log(`[Vault] Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}
//# sourceMappingURL=vault.js.map