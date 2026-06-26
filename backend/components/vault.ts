export async function getJwtSecretFromVault(retries = 30): Promise<any> {
    const vaultAddress = 'http://vault:8200';
    const vaultToken = 'root_token';

    for (let attempt = 1; attempt <= retries; attempt++) {
        try {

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

            console.log("[Vault Shared Component] Successfully retrieved JWT secret!");
            return jwtSecret;
        } catch (error: any) {
            console.error(`[Vault] Attempt ${attempt}/${retries} failed:`, error.message);
            if (attempt === retries) {
                console.error(`[Vault] All ${retries} attempts failed. Exiting.`);
                process.exit(1);
            }
            const calculatedDelay = Math.pow(2, attempt - 1) * 1000;
            const delay = Math.min(calculatedDelay, 5000);
            console.log(`[Vault] Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}
