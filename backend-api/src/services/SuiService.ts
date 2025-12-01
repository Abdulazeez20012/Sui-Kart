import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';
import { Ed25519Keypair } from '@mysten/sui.js/keypairs/ed25519';
import { TransactionBlock } from '@mysten/sui.js/transactions';

const NETWORK = (process.env.SUI_NETWORK as 'mainnet' | 'testnet' | 'devnet' | 'localnet') || 'testnet';
const PACKAGE_ID = process.env.PACKAGE_ID || '';

export class SuiService {
    private client: SuiClient;
    private serverKeypair: Ed25519Keypair;

    constructor() {
        const rpcUrl = process.env.SUI_RPC_URL || getFullnodeUrl(NETWORK);
        this.client = new SuiClient({ url: rpcUrl });

        // Initialize server keypair for gas sponsorship
        const privateKey = process.env.SERVER_PRIVATE_KEY;
        if (privateKey) {
            this.serverKeypair = Ed25519Keypair.fromSecretKey(
                Buffer.from(privateKey, 'hex')
            );
        } else {
            // Generate ephemeral keypair for development
            this.serverKeypair = new Ed25519Keypair();
            console.warn('⚠️  Using ephemeral server keypair. Set SERVER_PRIVATE_KEY in production.');
        }
    }

    getClient(): SuiClient {
        return this.client;
    }

    getServerAddress(): string {
        return this.serverKeypair.getPublicKey().toSuiAddress();
    }

    /**
     * Mint starter kart for new user
     */
    async mintStarterKart(userAddress: string): Promise<string> {
        const tx = new TransactionBlock();

        tx.moveCall({
            target: `${PACKAGE_ID}::kart_factory::mint_starter_kart`,
            arguments: [],
        });

        // Server sponsors gas
        tx.setSenderIfNotSet(this.serverKeypair.getPublicKey().toSuiAddress());
        tx.setGasBudget(10000000);

        const result = await this.client.signAndExecuteTransactionBlock({
            transactionBlock: tx,
            signer: this.serverKeypair,
            options: {
                showEffects: true,
                showObjectChanges: true,
            },
        });

        // Extract created kart object ID
        const createdObjects = result.objectChanges?.filter(
            (change) => change.type === 'created'
        );

        if (createdObjects && createdObjects.length > 0) {
            return (createdObjects[0] as any).objectId;
        }

        throw new Error('Failed to mint starter kart');
    }

    /**
     * Upgrade kart stats
     */
    async upgradeKart(
        kartObjectId: string,
        speedBoost: number,
        accelerationBoost: number,
        handlingBoost: number
    ): Promise<string> {
        const tx = new TransactionBlock();

        tx.moveCall({
            target: `${PACKAGE_ID}::kart_factory::upgrade_kart`,
            arguments: [
                tx.object(kartObjectId),
                tx.pure(speedBoost),
                tx.pure(accelerationBoost),
                tx.pure(handlingBoost),
            ],
        });

        tx.setSenderIfNotSet(this.serverKeypair.getPublicKey().toSuiAddress());
        tx.setGasBudget(10000000);

        const result = await this.client.signAndExecuteTransactionBlock({
            transactionBlock: tx,
            signer: this.serverKeypair,
        });

        return result.digest;
    }

    /**
     * Create tournament
     */
    async createTournament(
        name: string,
        entryFee: bigint,
        maxParticipants: number
    ): Promise<string> {
        const tx = new TransactionBlock();

        tx.moveCall({
            target: `${PACKAGE_ID}::tournament_module::create_tournament`,
            arguments: [
                tx.pure(name),
                tx.pure(entryFee),
                tx.pure(maxParticipants),
            ],
        });

        tx.setSenderIfNotSet(this.serverKeypair.getPublicKey().toSuiAddress());
        tx.setGasBudget(10000000);

        const result = await this.client.signAndExecuteTransactionBlock({
            transactionBlock: tx,
            signer: this.serverKeypair,
            options: {
                showEffects: true,
                showObjectChanges: true,
            },
        });

        const createdObjects = result.objectChanges?.filter(
            (change) => change.type === 'created'
        );

        if (createdObjects && createdObjects.length > 0) {
            return (createdObjects[0] as any).objectId;
        }

        throw new Error('Failed to create tournament');
    }

    /**
     * Get object details
     */
    async getObject(objectId: string): Promise<any> {
        return await this.client.getObject({
            id: objectId,
            options: {
                showContent: true,
                showOwner: true,
            },
        });
    }

    /**
     * Get objects owned by address
     */
    async getOwnedObjects(address: string): Promise<any[]> {
        const result = await this.client.getOwnedObjects({
            owner: address,
            options: {
                showContent: true,
                showType: true,
            },
        });

        return result.data;
    }
}

export const suiService = new SuiService();
