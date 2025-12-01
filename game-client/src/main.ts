import { Engine, Scene, ArcRotateCamera, Vector3, HemisphericLight, MeshBuilder, StandardMaterial, Color3, CannonJSPlugin } from '@babylonjs/core';
import * as CANNON from 'cannon';
import { KartController } from './KartController';
import { TrackLoader } from './TrackLoader';
import { HUD } from './HUD';

/**
 * SuiKart Game Client
 * 
 * Main entry point for the Babylon.js WebGL game
 */

export class Game {
    private engine: Engine;
    private scene: Scene;
    private camera: ArcRotateCamera;
    private kartController: KartController | null = null;
    private trackLoader: TrackLoader;
    private hud: HUD;

    constructor() {
        const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
        this.engine = new Engine(canvas, true, {
            preserveDrawingBuffer: true,
            stencil: true,
        });

        this.scene = new Scene(this.engine);
        this.trackLoader = new TrackLoader(this.scene);
        this.hud = new HUD();

        this.initializeScene();
        this.setupPhysics();
        this.loadAssets();
    }

    private initializeScene(): void {
        // Camera
        this.camera = new ArcRotateCamera(
            'camera',
            -Math.PI / 2,
            Math.PI / 3,
            15,
            Vector3.Zero(),
            this.scene
        );
        this.camera.attachControl(this.engine.getRenderingCanvas(), true);
        this.camera.lowerRadiusLimit = 8;
        this.camera.upperRadiusLimit = 25;

        // Lighting
        const light = new HemisphericLight('light', new Vector3(0, 1, 0), this.scene);
        light.intensity = 0.8;

        // Skybox
        const skybox = MeshBuilder.CreateBox('skybox', { size: 1000 }, this.scene);
        const skyboxMaterial = new StandardMaterial('skyboxMaterial', this.scene);
        skyboxMaterial.backFaceCulling = false;
        skyboxMaterial.diffuseColor = new Color3(0.5, 0.7, 1);
        skyboxMaterial.specularColor = new Color3(0, 0, 0);
        skybox.material = skyboxMaterial;
    }

    private setupPhysics(): void {
        // Enable Cannon.js physics
        const gravityVector = new Vector3(0, -9.81, 0);
        const physicsPlugin = new CannonJSPlugin(true, 10, CANNON);
        this.scene.enablePhysics(gravityVector, physicsPlugin);
    }

    private async loadAssets(): Promise<void> {
        this.updateLoadingProgress(10, 'Loading track...');

        try {
            // Load track
            await this.trackLoader.loadTrack();
            this.updateLoadingProgress(50, 'Loading kart...');

            // Create kart
            this.kartController = new KartController(this.scene, new Vector3(0, 1, 0));
            this.updateLoadingProgress(80, 'Initializing game...');

            // Setup camera follow
            this.setupCameraFollow();

            this.updateLoadingProgress(100, 'Ready!');
            setTimeout(() => this.hideLoadingScreen(), 500);

            // Start render loop
            this.startRenderLoop();
        } catch (error) {
            console.error('Failed to load assets:', error);
            this.updateLoadingProgress(0, 'Error loading game');
        }
    }

    private setupCameraFollow(): void {
        if (!this.kartController) return;

        this.scene.registerBeforeRender(() => {
            if (this.kartController) {
                const kartPosition = this.kartController.getPosition();
                this.camera.target = kartPosition;
            }
        });
    }

    private startRenderLoop(): void {
        this.engine.runRenderLoop(() => {
            this.scene.render();

            // Update HUD
            if (this.kartController) {
                const speed = this.kartController.getSpeed();
                this.hud.updateSpeed(speed);
            }
        });

        // Handle window resize
        window.addEventListener('resize', () => {
            this.engine.resize();
        });
    }

    private updateLoadingProgress(percent: number, text: string): void {
        const progressBar = document.getElementById('loadingProgress');
        const loadingText = document.getElementById('loadingText');

        if (progressBar) progressBar.style.width = `${percent}%`;
        if (loadingText) loadingText.textContent = text;
    }

    private hideLoadingScreen(): void {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    }

    public getScene(): Scene {
        return this.scene;
    }

    public getKartController(): KartController | null {
        return this.kartController;
    }
}

// Initialize game when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
    const game = new Game();

    // Expose game instance for debugging
    (window as any).game = game;
});
