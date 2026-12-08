const HUD_DEPTH = 10000;
const SLOT_COUNT = 6;
const SLOT_SIZE = 34;
const SLOT_GAP = 4;

export const HUD_COLORS = Object.freeze({
    red: 0x8d2028,
    redDark: 0x58151a,
    redLight: 0xb83a40,
    black: 0x171012,
    blackSoft: 0x291719,
    gold: 0xd7b45a,
    goldLight: 0xf5d982,
    goldDark: 0x8d6a2e
});

export function createHud(scene) {
    const hud = scene.add.container(0, 0)
        .setScrollFactor(0)
        .setDepth(HUD_DEPTH);

    const teamSlots = createTeamBar(scene, hud);
    createUtilityIcons(scene, hud);

    return {
        setTeam(team = []) {
            teamSlots.forEach((slot, index) => {
                slot.setPokemon(team[index] ?? null);
            });
        }
    };
}

function createTeamBar(scene, hud) {
    const margin = 10;
    const panelX = margin;
    const panelHeight = 42;
    const panelY = scene.scale.height - panelHeight - margin;
    const partyHolderSize = 30;
    const partyBallSize = 22;
    const panelPadding = 8;
    const partyBallGap = 6;
    const slotsWidth = SLOT_COUNT * SLOT_SIZE + (SLOT_COUNT - 1) * SLOT_GAP;
    const panelWidth = panelPadding * 2 + partyHolderSize + partyBallGap + slotsWidth;
    const panel = scene.add.graphics();

    panel.fillStyle(HUD_COLORS.black, 0.98);
    panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 5);
    panel.fillStyle(HUD_COLORS.red, 1);
    panel.fillRoundedRect(panelX + 3, panelY + 3, panelWidth - 6, panelHeight - 6, 4);
    panel.lineStyle(2, HUD_COLORS.gold, 1);
    panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 5);
    panel.fillStyle(HUD_COLORS.gold, 1);
    panel.fillRoundedRect(panelX + 7, panelY + 3, panelWidth - 14, 2, 1);
    hud.add(panel);

    const partyBallX = panelX + panelPadding;
    const partyHolderY = panelY + (panelHeight - partyHolderSize) / 2;
    const partyHolder = scene.add.graphics();
    partyHolder.fillStyle(HUD_COLORS.black, 1);
    partyHolder.fillCircle(
        partyBallX + partyHolderSize / 2,
        partyHolderY + partyHolderSize / 2,
        partyHolderSize / 2
    );
    partyHolder.lineStyle(2, HUD_COLORS.gold, 1);
    partyHolder.strokeCircle(
        partyBallX + partyHolderSize / 2,
        partyHolderY + partyHolderSize / 2,
        partyHolderSize / 2
    );
    hud.add(partyHolder);

    const partyBallY = panelY + (panelHeight - partyBallSize) / 2;
    drawPartyPokeball(
        scene,
        hud,
        partyBallX + (partyHolderSize - partyBallSize) / 2,
        partyBallY,
        partyBallSize
    );

    const slotsY = panelY + (panelHeight - SLOT_SIZE) / 2;
    return Array.from({ length: SLOT_COUNT }, (_, index) => {
        const x = partyBallX + partyHolderSize + partyBallGap
            + index * (SLOT_SIZE + SLOT_GAP);
        const slot = createTeamSlot(scene, hud, x, slotsY, index + 1);
        return slot;
    });
}

function createTeamSlot(scene, hud, x, y, number) {
    const frame = scene.add.graphics();
    const centerX = x + SLOT_SIZE / 2 + 1;
    const centerY = y + SLOT_SIZE / 2 + 4;
    const emptyMarker = createEmptyPokeball(scene, centerX, centerY);
    const pokemonSprite = scene.add.image(centerX, centerY, '__DEFAULT')
        .setVisible(false);
    const numberText = scene.add.text(x + 3, y + 1, String(number), {
        color: '#f5d982',
        fontFamily: 'monospace',
        fontSize: '9px',
        fontStyle: 'bold'
    }).setOrigin(0, 0).setShadow(1, 1, '#171012', 2);

    const drawFrame = (occupied) => {
        frame.clear();
        frame.fillStyle(occupied ? HUD_COLORS.redDark : HUD_COLORS.black, 1);
        frame.fillRoundedRect(x, y, SLOT_SIZE, SLOT_SIZE, 4);
        frame.lineStyle(1, occupied ? HUD_COLORS.gold : HUD_COLORS.redLight, 1);
        frame.strokeRoundedRect(x, y, SLOT_SIZE, SLOT_SIZE, 4);
        frame.fillStyle(occupied ? HUD_COLORS.redLight : HUD_COLORS.blackSoft, 1);
        frame.fillRoundedRect(x + 4, y + 3, SLOT_SIZE - 8, 1, 1);
    };

    drawFrame(false);
    hud.add([frame, emptyMarker, pokemonSprite, numberText]);

    return {
        setPokemon(pokemon) {
            if (!pokemon) {
                pokemonSprite.setVisible(false);
                emptyMarker.setVisible(true);
                drawFrame(false);
                return;
            }

            const textureKey = typeof pokemon === 'string'
                ? pokemon
                : pokemon.texture;
            const frameName = typeof pokemon === 'string'
                ? undefined
                : pokemon.frame;

            if (!textureKey || !scene.textures.exists(textureKey)) {
                throw new Error(`Sprite de Pokémon não encontrado: "${textureKey}".`);
            }

            pokemonSprite
                .setTexture(textureKey, frameName)
                .setScale(1);
            pokemonSprite.setScale(Math.min(
                18 / pokemonSprite.width,
                18 / pokemonSprite.height
            ));
            pokemonSprite.setVisible(true);
            emptyMarker.setVisible(false);
            drawFrame(true);
        }
    };
}

function createEmptyPokeball(scene, centerX, centerY) {
    const marker = scene.add.graphics();
    const x = centerX - 6;
    const y = centerY - 6;

    marker.fillStyle(HUD_COLORS.black, 0.85);
    marker.fillRect(x, y, 12, 12);
    marker.fillStyle(HUD_COLORS.redLight, 1);
    marker.fillRect(x + 2, y + 2, 8, 3);
    marker.fillStyle(HUD_COLORS.goldLight, 1);
    marker.fillRect(x + 2, y + 6, 8, 3);
    marker.fillStyle(HUD_COLORS.black, 1);
    marker.fillRect(x + 1, y + 5, 10, 2);
    marker.fillStyle(HUD_COLORS.gold, 1);
    marker.fillRect(x + 5, y + 5, 2, 2);
    marker.fillStyle(HUD_COLORS.black, 1);
    marker.fillRect(x + 5, y + 5, 1, 1);
    return marker;
}

function drawPartyPokeball(scene, hud, x, y, size) {
    const ball = scene.add.graphics();
    const centerX = x + size / 2;
    const centerY = y + size / 2;

    ball.fillStyle(HUD_COLORS.black, 1);
    ball.fillRoundedRect(x, y, size, size, 7);
    ball.fillStyle(HUD_COLORS.redLight, 1);
    ball.fillRoundedRect(x + 2, y + 2, size - 4, 9, 5);
    ball.fillStyle(HUD_COLORS.goldLight, 1);
    ball.fillRoundedRect(x + 2, y + 11, size - 4, size - 13, 5);
    ball.fillStyle(HUD_COLORS.black, 1);
    ball.fillRect(x + 1, y + 9, size - 2, 4);
    ball.fillStyle(HUD_COLORS.goldLight, 1);
    ball.fillCircle(centerX, centerY, 4);
    ball.lineStyle(1, HUD_COLORS.black, 1);
    ball.strokeCircle(centerX, centerY, 4);
    ball.fillStyle(HUD_COLORS.goldDark, 1);
    ball.fillCircle(centerX, centerY, 2);
    hud.add(ball);
}

function createUtilityIcons(scene, hud) {
    const panelWidth = 58;
    const panelHeight = 46;
    const gap = 5;
    const margin = 10;
    const startX = scene.scale.width - margin - panelWidth * 2 - gap;
    const y = 10;

    createUtilityIcon(scene, hud, startX, y, panelWidth, panelHeight, 'MOCHILA', 'bag');
    createUtilityIcon(
        scene,
        hud,
        startX + panelWidth + gap,
        y,
        panelWidth,
        panelHeight,
        'POKÉDEX',
        'pokedex'
    );
}

function createUtilityIcon(scene, hud, x, y, width, height, label, iconType) {
    const card = scene.add.graphics();
    card.fillStyle(HUD_COLORS.black, 0.98);
    card.fillRoundedRect(x, y, width, height, 5);
    card.fillStyle(HUD_COLORS.red, 1);
    card.fillRoundedRect(x + 3, y + 3, width - 6, height - 6, 4);
    card.lineStyle(2, HUD_COLORS.gold, 1);
    card.strokeRoundedRect(x, y, width, height, 5);
    card.fillStyle(HUD_COLORS.gold, 1);
    card.fillRoundedRect(x + 6, y + 3, width - 12, 2, 1);
    hud.add(card);

    const centerX = x + width / 2;
    const centerY = y + 16;
    const icon = scene.add.graphics();
    if (iconType === 'bag') {
        drawBackpack(icon, centerX, centerY);
    } else {
        drawPokedex(icon, centerX, centerY);
    }
    hud.add(icon);

    const text = scene.add.text(centerX, y + 35, label, {
        color: '#f5d982',
        fontFamily: 'monospace',
        fontSize: '7px',
        fontStyle: 'bold'
    }).setOrigin(0.5, 0.5);
    hud.add(text);
}

function drawBackpack(graphics, centerX, centerY) {
    const x = centerX - 8;
    const y = centerY - 8;

    graphics.fillStyle(HUD_COLORS.black, 1);
    graphics.fillRect(x + 4, y, 8, 3);
    graphics.fillRect(x + 1, y + 3, 14, 12);
    graphics.fillRect(x - 1, y + 5, 3, 8);
    graphics.fillRect(x + 14, y + 5, 3, 8);
    graphics.fillStyle(0x9b6338, 1);
    graphics.fillRect(x + 4, y + 2, 8, 2);
    graphics.fillStyle(0xd19a4d, 1);
    graphics.fillRect(x + 3, y + 4, 10, 8);
    graphics.fillStyle(0xf0c66f, 1);
    graphics.fillRect(x + 5, y + 5, 6, 2);
    graphics.fillStyle(HUD_COLORS.redDark, 1);
    graphics.fillRect(x + 7, y + 8, 3, 3);
}

function drawPokedex(graphics, centerX, centerY) {
    const x = centerX - 7;
    const y = centerY - 9;

    graphics.fillStyle(HUD_COLORS.black, 1);
    graphics.fillRect(x + 2, y, 11, 18);
    graphics.fillRect(x, y + 2, 15, 14);
    graphics.fillStyle(HUD_COLORS.red, 1);
    graphics.fillRect(x + 2, y + 2, 11, 14);
    graphics.fillStyle(HUD_COLORS.redLight, 1);
    graphics.fillRect(x + 4, y + 3, 7, 2);
    graphics.fillStyle(HUD_COLORS.black, 1);
    graphics.fillRect(x + 3, y + 6, 9, 5);
    graphics.fillStyle(HUD_COLORS.goldLight, 1);
    graphics.fillRect(x + 4, y + 7, 7, 3);
    graphics.fillStyle(0xf0c66f, 1);
    graphics.fillRect(x + 6, y + 12, 3, 2);
} 
