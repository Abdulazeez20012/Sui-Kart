import { Scene, MeshBuilder, Vector3, PhysicsImpostor, Color3, StandardMaterial, Mesh, Quaternion } from '@babylonjs/core';

/**
 * KartController - Handles kart physics and controls
 */

export class KartController {
    private scene: Scene;
    private kartMesh: Mesh;
    private speed = 0;
    private maxSpeed = 30;
    private acceleration = 0.5;
    private deceleration = 0.3;
    private turnSpeed = 0.05;
    private driftFactor = 0.8;

    // Input state
    private keys = {
        forward: false,
        backward: false,
        left: false,
        right: false,
        boost: false,
    };

    constructor(scene: Scene, startPosition: Vector3) {
        this.scene = scene;
        this.kartMesh = this.createKart(startPosition);
        this.setupControls();
        this.setupPhysics();
        this.setupUpdateLoop();
    }

    private createKart(position: Vector3): Mesh {
        // Create simple kart (box for now - replace with 3D model)
        const body = MeshBuilder.CreateBox('kartBody', {
            width: 1.2,
            height: 0.6,
            depth: 2,
        }, this.scene);
        body.position = position;

        const material = new StandardMaterial('kartMaterial', this.scene);
        material.diffuseColor = new Color3(1, 0.3, 0.2); // Orange-red
        material.specularColor = new Color3(0.5, 0.5, 0.5);
        body.material = material;

        // Add wheels (visual only)
        const wheelPositions = [
            new Vector3(-0.5, -0.3, 0.7),
            new Vector3(0.5, -0.3, 0.7),
            new Vector3(-0.5, -0.3, -0.7),
            new Vector3(0.5, -0.3, -0.7),
        ];

        wheelPositions.forEach((pos, i) => {
            const wheel = MeshBuilder.CreateCylinder(`wheel${i}`, {
                diameter: 0.5,
                height: 0.3,
            }, this.scene);
            wheel.rotation.z = Math.PI / 2;
            wheel.parent = body;
            wheel.position = pos;

            const wheelMat = new StandardMaterial(`wheelMat${i}`, this.scene);
            wheelMat.diffuseColor = new Color3(0.1, 0.1, 0.1);
            wheel.material = wheelMat;
        });

        return body;
    }

    private setupPhysics(): void {
        this.kartMesh.physicsImpostor = new PhysicsImpostor(
            this.kartMesh,
            PhysicsImpostor.BoxImpostor,
            { mass: 10, friction: 0.5, restitution: 0.3 },
            this.scene
        );
    }

    private setupControls(): void {
        // Keyboard controls
        window.addEventListener('keydown', (e) => {
            switch (e.key.toLowerCase()) {
                case 'w':
                case 'arrowup':
                    this.keys.forward = true;
                    break;
                case 's':
                case 'arrowdown':
                    this.keys.backward = true;
                    break;
                case 'a':
                case 'arrowleft':
                    this.keys.left = true;
                    break;
                case 'd':
                case 'arrowright':
                    this.keys.right = true;
                    break;
                case ' ':
                    this.keys.boost = true;
                    break;
            }
        });

        window.addEventListener('keyup', (e) => {
            switch (e.key.toLowerCase()) {
                case 'w':
                case 'arrowup':
                    this.keys.forward = false;
                    break;
                case 's':
                case 'arrowdown':
                    this.keys.backward = false;
                    break;
                case 'a':
                case 'arrowleft':
                    this.keys.left = false;
                    break;
                case 'd':
                case 'arrowright':
                    this.keys.right = false;
                    break;
                case ' ':
                    this.keys.boost = false;
                    break;
            }
        });
    }

    private setupUpdateLoop(): void {
        this.scene.registerBeforeRender(() => {
            this.update();
        });
    }

    private update(): void {
        // Acceleration/Deceleration
        if (this.keys.forward) {
            const accel = this.keys.boost ? this.acceleration * 1.5 : this.acceleration;
            this.speed = Math.min(this.speed + accel, this.keys.boost ? this.maxSpeed * 1.3 : this.maxSpeed);
        } else if (this.keys.backward) {
            this.speed = Math.max(this.speed - this.acceleration * 0.7, -this.maxSpeed * 0.5);
        } else {
            // Natural deceleration
            if (this.speed > 0) {
                this.speed = Math.max(0, this.speed - this.deceleration);
            } else if (this.speed < 0) {
                this.speed = Math.min(0, this.speed + this.deceleration);
            }
        }

        // Turning
        if (this.speed !== 0) {
            if (this.keys.left) {
                this.kartMesh.rotation.y += this.turnSpeed * (this.speed / this.maxSpeed);
            }
            if (this.keys.right) {
                this.kartMesh.rotation.y -= this.turnSpeed * (this.speed / this.maxSpeed);
            }
        }

        // Apply forward movement
        if (this.speed !== 0) {
            const forward = this.kartMesh.forward;
            const movement = forward.scale(this.speed * 0.1);
            this.kartMesh.position.addInPlace(movement);

            // Update physics impostor
            if (this.kartMesh.physicsImpostor) {
                this.kartMesh.physicsImpostor.setLinearVelocity(new Vector3(
                    movement.x * 10,
                    this.kartMesh.physicsImpostor.getLinearVelocity()!.y,
                    movement.z * 10
                ));
            }
        }
    }

    public getPosition(): Vector3 {
        return this.kartMesh.position.clone();
    }

    public getSpeed(): number {
        return Math.abs(this.speed);
    }

    public getMesh(): Mesh {
        return this.kartMesh;
    }

    public getSpeedKmh(): number {
        // Convert speed units to km/h for display
        return Math.round(this.getSpeed() * 10);
    }
}
