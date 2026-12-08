import { HUD_COLORS } from './createHud.js';

const PANEL_DEPTH = 11000;
const TEXT_COLOR = '#f5d982';

export function createHudPanels(scene) {
    const panels = scene.add.container(0, 0)
        .setScrollFactor(0)
        .setDepth(PANEL_DEPTH);
    const backpack = createBackpackPanel(scene);
    const pokedex = createPokedexPanel(scene);
    let activePanel = null;

    panels.add([backpack, pokedex]);

    return {
        toggle(name) {
            if (activePanel === name) {
                backpack.setVisible(false);
                pokedex.setVisible(false);
                activePanel = null;
                return;
            }

            backpack.setVisible(name === 'backpack');
            pokedex.setVisible(name === 'pokedex');
            activePanel = name;
        }
    };
}

function createBackpackPanel(scene) {
    const width = 500;
    const height = 320;
    const x = (scene.scale.width - width) / 2;
    const y = (scene.scale.height - height) / 2;
    const panel = scene.add.container(0, 0);

    addPanelBox(scene, panel, x, y, width, height, HUD_COLORS.black, HUD_COLORS.gold);
    addPanelBox(
        scene,
        panel,
        x + 12,
        y + 8,
        width - 24,
        24,
        HUD_COLORS.red,
        HUD_COLORS.gold
    );
    addLabel(scene, panel, x + width / 2, y + 11, 'MOCHILA', 12, 0.5);

    const contentY = y + 38;
    const contentHeight = height - 52;
    const sidebarX = x + 14;
    const sidebarWidth = 110;
    const inventoryX = sidebarX + sidebarWidth + 12;
    const inventoryWidth = width - (inventoryX - x) - 14;

    addPanelBox(
        scene,
        panel,
        sidebarX,
        contentY,
        sidebarWidth,
        contentHeight,
        HUD_COLORS.blackSoft,
        HUD_COLORS.redLight
    );
    addPanelBox(
        scene,
        panel,
        inventoryX,
        contentY,
        inventoryWidth,
        contentHeight,
        HUD_COLORS.blackSoft,
        HUD_COLORS.redLight
    );

    addTab(scene, panel, sidebarX + 8, contentY + 12, sidebarWidth - 16, 44, 'POÇÕES');
    addTab(
        scene,
        panel,
        sidebarX + 8,
        contentY + 64,
        sidebarWidth - 16,
        44,
        'POKÉBOLAS'
    );

    const slotSize = 54;
    const slotGap = 8;
    const columns = 4;
    const rows = 3;
    const gridWidth = columns * slotSize + (columns - 1) * slotGap;
    const gridHeight = rows * slotSize + (rows - 1) * slotGap;
    const gridX = inventoryX + (inventoryWidth - gridWidth) / 2;
    const gridY = contentY + (contentHeight - gridHeight) / 2;

    for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
            addPanelBox(
                scene,
                panel,
                gridX + column * (slotSize + slotGap),
                gridY + row * (slotSize + slotGap),
                slotSize,
                slotSize,
                HUD_COLORS.black,
                HUD_COLORS.redLight
            );
        }
    }

    return panel.setVisible(false);
}

function createPokedexPanel(scene) {
    const width = 380;
    const height = 480;
    const x = (scene.scale.width - width) / 2;
    const y = (scene.scale.height - height) / 2;
    const panel = scene.add.container(0, 0);

    addPanelBox(scene, panel, x, y, width, height, HUD_COLORS.black, HUD_COLORS.gold);
    addPanelBox(
        scene,
        panel,
        x + 12,
        y + 8,
        width - 24,
        24,
        HUD_COLORS.red,
        HUD_COLORS.gold
    );
    addLabel(scene, panel, x + width / 2, y + 11, 'POKÉDEX', 12, 0.5);

    const detailsX = x + 14;
    const detailsY = y + 40;
    const detailsWidth = width - 28;
    const detailsHeight = 94;
    addPanelBox(
        scene,
        panel,
        detailsX,
        detailsY,
        detailsWidth,
        detailsHeight,
        HUD_COLORS.blackSoft,
        HUD_COLORS.redLight
    );
    addLabel(scene, panel, detailsX + 10, detailsY + 8, 'NOME: —', 10);
    addLabel(scene, panel, detailsX + 10, detailsY + 30, 'TIPO: —', 10);
    addLabel(scene, panel, detailsX + 10, detailsY + 52, 'RARIDADE: —', 10);
    addLabel(scene, panel, detailsX + 10, detailsY + 72, 'DESCRIÇÃO: —', 9);
    const portraitSize = 66;
    addPanelBox(
        scene,
        panel,
        detailsX + detailsWidth - portraitSize - 10,
        detailsY + 12,
        portraitSize,
        portraitSize,
        HUD_COLORS.black,
        HUD_COLORS.gold
    );

    addLabel(scene, panel, x + 16, y + 140, 'FILTRO: TIPOS', 10);
    const types = ['Água', 'Fogo', 'Grama', 'Elétrico', 'Luta', 'Pedra'];
    const typeColumns = 3;
    const typeGap = 6;
    const typeWidth = (width - 28 - (typeColumns - 1) * typeGap) / typeColumns;
    const typeHeight = 25;
    const typesX = x + 14;
    const typesY = y + 158;

    types.forEach((type, index) => {
        const row = Math.floor(index / typeColumns);
        const column = index % typeColumns;
        const typeX = typesX + column * (typeWidth + typeGap);
        const typeY = typesY + row * (typeHeight + typeGap);
        addPanelBox(
            scene,
            panel,
            typeX,
            typeY,
            typeWidth,
            typeHeight,
            HUD_COLORS.redDark,
            HUD_COLORS.gold
        );
        addLabel(scene, panel, typeX + typeWidth / 2, typeY + 5, type, 9, 0.5);
    });

    addLabel(scene, panel, x + 16, y + 224, 'ESPÉCIES', 10);
    addPanelBox(
        scene,
        panel,
        x + 14,
        y + 242,
        width - 28,
        height - 256,
        HUD_COLORS.blackSoft,
        HUD_COLORS.redLight
    );

    return panel.setVisible(false);
}

function addPanelBox(
    scene,
    parent,
    x,
    y,
    width,
    height,
    fill = HUD_COLORS.redDark,
    border = HUD_COLORS.gold
) {
    const graphics = scene.add.graphics();
    graphics.fillStyle(HUD_COLORS.black, 1);
    graphics.fillRoundedRect(x, y, width, height, 5);
    graphics.fillStyle(fill, 1);
    graphics.fillRoundedRect(x + 2, y + 2, width - 4, height - 4, 4);
    graphics.lineStyle(2, border, 1);
    graphics.strokeRoundedRect(x, y, width, height, 5);
    parent.add(graphics);
    return graphics;
}

function addTab(scene, parent, x, y, width, height, label) {
    addPanelBox(scene, parent, x, y, width, height, HUD_COLORS.red, HUD_COLORS.gold);
    addLabel(scene, parent, x + width / 2, y + 15, label, 10, 0.5);
}

function addLabel(scene, parent, x, y, text, fontSize, originX = 0) {
    const label = scene.add.text(x, y, text, {
        color: TEXT_COLOR,
        fontFamily: 'monospace',
        fontSize: `${fontSize}px`,
        fontStyle: 'bold'
    }).setOrigin(originX, 0).setShadow(1, 1, '#171012', 2);
    parent.add(label);
    return label;
}
