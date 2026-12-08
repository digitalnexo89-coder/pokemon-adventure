import Phaser from 'phaser';
import { createMapCollisions } from '../systems/createMapCollisions.js';
import { createHud } from '../ui/createHud.js';
import { createHudPanels } from '../ui/createHudPanels.js';

const MAP_OFFSET_X = 80;
const PLAYER_SCALE = 2;
const PLAYER_SPEED = 3;
const SOUTH_WALK_ANIMATION = 'personagem-sul-andando';
const NORTH_WALK_ANIMATION = 'personagem-norte-andando';
const EAST_WALK_ANIMATION = 'personagem-leste-andando';
const WEST_WALK_ANIMATION = 'personagem-oeste-andando';

export default class WorldScene extends Phaser.Scene {
    constructor() {
        super('world');
    }

    preload() {
        this.load.tilemapTiledJSON('map1', '/assets/maps/map1.tmj');
        this.load.image(
            'serene-village-01',
            '/assets/maps/B-C-D-E_Serene_Village_01.png'
        );
        this.load.image(
            'serene-village-03',
            '/assets/maps/B-C-D-E_Serene_Village_03.png'
        );

        this.load.spritesheet(
            'personagem-direita',
            '/assets/personagens/Personagem-Direita.png',
            {
                frameWidth: 32,
                frameHeight: 32
            }
        );
        this.load.spritesheet(
            'personagem-esquerda',
            '/assets/personagens/Personagem-Esquerda.png',
            {
                frameWidth: 32,
                frameHeight: 32
            }
        );
        this.load.spritesheet(
            'personagem-norte',
            '/assets/personagens/Personagem-Costa.png',
            {
                frameWidth: 32,
                frameHeight: 32
            }
        );
        this.load.spritesheet(
            'personagem-sul',
            '/assets/personagens/Personagem-Frente.png',
            {
                frameWidth: 32,
                frameHeight: 32
            }
        );
    }

    create() {
        this.anims.create({
            key: SOUTH_WALK_ANIMATION,
            frames: this.anims.generateFrameNumbers('personagem-sul', {
                start: 0,
                end: 2
            }),
            frameRate: 7,
            repeat: -1
        });
        this.anims.create({
            key: NORTH_WALK_ANIMATION,
            frames: this.anims.generateFrameNumbers('personagem-norte', {
                start: 0,
                end: 2
            }),
            frameRate: 7,
            repeat: -1
        });
        this.anims.create({
            key: EAST_WALK_ANIMATION,
            frames: this.anims.generateFrameNumbers('personagem-direita', {
                start: 0,
                end: 2
            }),
            frameRate: 7,
            repeat: -1
        });
        this.anims.create({
            key: WEST_WALK_ANIMATION,
            frames: this.anims.generateFrameNumbers('personagem-esquerda', {
                start: 0,
                end: 2
            }),
            frameRate: 7,
            repeat: -1
        });

        this.tilemap = this.make.tilemap({ key: 'map1' });

        const tilesets = [
            this.tilemap.addTilesetImage(
                'B-C-D-E_Serene_Village_01',
                'serene-village-01'
            ),
            this.tilemap.addTilesetImage(
                'B-C-D-E_Serene_Village_03',
                'serene-village-03'
            )
        ];

        if (tilesets.some((tileset) => !tileset)) {
            throw new Error('Não foi possível carregar os Tilesets do mapa.');
        }

        this.tilemap.layers.forEach((layerData, index) => {
            const layer = this.tilemap.createLayer(
                layerData.name,
                tilesets,
                MAP_OFFSET_X,
                0
            );

            if (!layer) {
                throw new Error(
                    `Não foi possível criar a camada visual "${layerData.name}".`
                );
            }

            layer.setDepth(index);
        });

        const mapHeight = this.tilemap.heightInPixels;
        const mapWidth = this.tilemap.widthInPixels;

        this.matter.world.setBounds(
            MAP_OFFSET_X,
            0,
            mapWidth,
            mapHeight
        );

        this.player = this.matter.add.sprite(
            MAP_OFFSET_X + mapWidth / 2,
            270,
            'personagem-direita',
            1,
            {
                shape: {
                    type: 'rectangle',
                    width: 14,
                    height: 12
                }
            }
        );
        this.player
            .setScale(PLAYER_SCALE)
            .setIgnoreGravity(true)
            .setFixedRotation()
            .setFriction(0)
            .setFrictionAir(0)
            .setBounce(0);
        this.player.setDepth(this.tilemap.layers.length + 1);
        this.playerFacing = {
            texture: 'personagem-direita',
            flipX: false
        };

        this.obstacles = createMapCollisions(
            this,
            this.tilemap,
            MAP_OFFSET_X
        );

        this.cursors = this.input.keyboard.addKeys('W,A,S,D,I,P');

        this.cameras.main
            .setBounds(0, 0, 960, mapHeight)
            .setRoundPixels(true)
            .startFollow(this.player);

        this.hud = createHud(this);
        this.hudPanels = createHudPanels(this);
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.cursors.I)) {
            this.hudPanels.toggle('backpack');
        }
        if (Phaser.Input.Keyboard.JustDown(this.cursors.P)) {
            this.hudPanels.toggle('pokedex');
        }

        let directionX = 0;
        let directionY = 0;

        if (this.cursors.W.isDown) directionY -= 1;
        if (this.cursors.S.isDown) directionY += 1;
        if (this.cursors.A.isDown) directionX -= 1;
        if (this.cursors.D.isDown) directionX += 1;

        const direction = new Phaser.Math.Vector2(
            directionX,
            directionY
        ).normalize();

        this.player.setVelocity(
            direction.x * PLAYER_SPEED,
            direction.y * PLAYER_SPEED
        );

        if (directionY > 0) {
            this.player.play(SOUTH_WALK_ANIMATION, true);
            this.player.setFlipX(false);
            this.playerFacing = { texture: 'personagem-sul', flipX: false };
        } else if (directionY < 0) {
            this.player.play(NORTH_WALK_ANIMATION, true);
            this.player.setFlipX(false);
            this.playerFacing = { texture: 'personagem-norte', flipX: false };
        } else if (directionX < 0) {
            this.player.play(WEST_WALK_ANIMATION, true);
            this.player.setFlipX(false);
            this.playerFacing = { texture: 'personagem-esquerda', flipX: false };
        } else if (directionX > 0) {
            this.player.play(EAST_WALK_ANIMATION, true);
            this.player.setFlipX(true);
            this.playerFacing = { texture: 'personagem-direita', flipX: true };
        } else {
            this.player.anims.stop();
            this.player
                .setTexture(this.playerFacing.texture, 1)
                .setFlipX(this.playerFacing.flipX);
        }
    }
}
