'use client';

import { useState } from 'react';
import { LogIn } from 'lucide-react';

/**
 * zkLogin Button Component
 * 
 * In production, this would:
 * 1. Initiate OAuth flow with Google/Apple
 * 2. Generate ephemeral keypair
 * 3. Get JWT from provider
 * 4. Derive Sui address via zkLogin
 * 5. Call backend /auth/zklogin/callback
 * 6. Save session token
 * 
 * This is a STUB implementation for demo purposes.
 */

export default function ZkLoginButton() {
    const [isLoading, setIsLoading] = useState(false);

    const handleZkLogin = async () => {
        setIsLoading(true);

        try {
            // STUB: In production, this would initiate real zkLogin flow
            // For now, simulate OAuth redirect

            const clientId = process.env.NEXT_PUBLIC_ZKLOGIN_CLIENT_ID;
            const redirectUri = process.env.NEXT_PUBLIC_REDIRECT_URI;

            // In production:
            // const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=id_token&scope=openid email profile`;
            // window.location.href = authUrl;

            // For demo, simulate callback
            console.log('zkLogin initiated - In production, this would redirect to OAuth provider');

            // Mock successful login after delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Call backend auth endpoint (mock)
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/zklogin/callback`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    provider: 'google',
                    idToken: 'mock_token',
                    nonce: 'mock_nonce',
                }),
            });

            if (response.ok) {
                const { token, user } = await response.json();
                localStorage.setItem('auth_token', token);
                localStorage.setItem('user', JSON.stringify(user));

                // Redirect to profile or game
                window.location.href = '/profile';
            }
        } catch (error) {
            console.error('zkLogin error:', error);
            alert('Login failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <button
            onClick={handleZkLogin}
            disabled={isLoading}
            className="btn-primary inline-flex items-center"
        >
            <LogIn className="mr-2" size={20} />
            {isLoading ? 'Signing in...' : 'Sign in with Google'}
        </button>
    );
}

/**
 * INTEGRATION INSTRUCTIONS:
 * 
 * To implement real zkLogin:
 * 
 * 1. Install zkLogin SDK:
 *    npm install @mysten/zklogin
 * 
 * 2. Set up OAuth app:
 *    - Create OAuth app in Google Cloud Console
 *    - Get client ID and client secret
 *    - Configure redirect URI: /auth/callback
 * 
 * 3. Implement OAuth flow:
 *    import { generateNonce, generateRandomness } from '@mysten/zklogin';
 *    
 *    const nonce = generateNonce(publicKey, maxEpoch, randomness);
 *    // Redirect to OAuth provider with nonce
 * 
 * 4. Handle callback:
 *    - Parse ID token from URL
 *    - Verify token signature
 *    - Derive Sui address from token + ephemeral public key
 *    - Call backend to create session
 * 
 * 5. See official docs:
 *    https://docs.sui.io/concepts/cryptography/zklogin
 */
