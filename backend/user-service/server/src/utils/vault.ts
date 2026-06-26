async function fetchFromVault(path: string, retries = 30): Promise<any> {
    const vaultAddress = 'http://vault:8200';
    const vaultToken = 'root_token';

    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const response = await fetch(`${vaultAddress}/v1/secret/data/${path}`, {
                method: 'GET',
                headers: {
                    'X-Vault-Token': vaultToken
                }
            });

            if (!response.ok) {
                throw new Error(`Vault returned an error: ${response.statusText}`);
            }

            const data = await response.json() as any;
            return data.data.data;
        } catch (error: any) {
            console.error(`[Vault] Attempt ${attempt}/${retries} failed for ${path}:`, error.message);
            if (attempt === retries) {
                console.error(`[Vault] All ${retries} attempts failed for ${path}. Exiting.`);
                process.exit(1);
            }
            const calculatedDelay = Math.pow(2, attempt - 1) * 1000;
            const delay = Math.min(calculatedDelay, 5000);
            console.log(`[Vault] Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}

export async function getJwtSecretFromVault() {
    console.log("[Vault Component] Fetching JWT secret from Vault...");
    const secrets = await fetchFromVault('jwt');
    console.log("[Vault Component] Successfully retrieved JWT secret!");
    return secrets.secret_key;
}

export async function getJwtRefreshSecretFromVault() {
    console.log("[Vault Component] Fetching JWT refresh secret from Vault...");
    const secrets = await fetchFromVault('jwt');
    console.log("[Vault Component] Successfully retrieved JWT refresh secret!");
    return secrets.refresh_secret;
}

export async function getIntraSecretsFromVault() {
    console.log("[Vault Component] Fetching Intra secrets from Vault...");
    const secrets = await fetchFromVault('intra');
    console.log("[Vault Component] Successfully retrieved Intra secrets!");
    return {
        uid: secrets.uid,
        secret: secrets.secret,
        callback: secrets.callback
    };
}
