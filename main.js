import Phaser from 'phaser';
import WorldScene from './scenes/WorldScene.js';
import './style.css';

const config = {
    type: Phaser.AUTO,
    width: 960,
    height: 540,
    parent: 'game',
    backgroundColor: '#75b85a',
    pixelArt: true,

    physics: {
        default: 'matter',
        matter: {
            gravity: {
                y: 0
            },
            debug: false
        }
    },

    scene: [WorldScene]
};

export const game = new Phaser.Game(config);
