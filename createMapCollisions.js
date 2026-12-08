function getPolygonArea(points) {
    let area = 0;

    for (let index = 0; index < points.length; index++) {
        const current = points[index];
        const next = points[(index + 1) % points.length];
        area += current.x * next.y - next.x * current.y;
    }

    return Math.abs(area) / 2;
}

function getPolygonCentroid(points) {
    let signedArea = 0;
    let centerX = 0;
    let centerY = 0;

    for (let index = 0; index < points.length; index++) {
        const current = points[index];
        const next = points[(index + 1) % points.length];
        const crossProduct = current.x * next.y - next.x * current.y;

        signedArea += crossProduct;
        centerX += (current.x + next.x) * crossProduct;
        centerY += (current.y + next.y) * crossProduct;
    }

    return {
        x: centerX / (3 * signedArea),
        y: centerY / (3 * signedArea)
    };
}

export function createMapCollisions(scene, tilemap, offsetX = 0, offsetY = 0) {
    const collisionLayer = tilemap.getObjectLayer('Colisoes');

    if (!collisionLayer) {
        throw new Error('O mapa não possui a camada de objetos "Colisoes".');
    }

    const bodies = [];

    collisionLayer.objects.forEach((object) => {
        if (object.visible === false) {
            return;
        }

        const isRectangle = (
            object.rectangle
            && Number.isFinite(object.width)
            && Number.isFinite(object.height)
            && object.width > 0
            && object.height > 0
        );
        const hasPolygon = Array.isArray(object.polygon)
            && object.polygon.length >= 3
            && getPolygonArea(object.polygon) > 0;

        if (object.rotation !== 0 && (isRectangle || hasPolygon)) {
            throw new Error(
                `O objeto Tiled ${object.id} está rotacionado e precisa de tratamento especial.`
            );
        }

        if (isRectangle) {
            bodies.push(scene.matter.add.rectangle(
                offsetX + object.x + object.width / 2,
                offsetY + object.y + object.height / 2,
                object.width,
                object.height,
                {
                    isStatic: true,
                    friction: 0,
                    frictionStatic: 0,
                    restitution: 0,
                    label: `Tiled object ${object.id}`
                }
            ));

            return;
        }

        if (!hasPolygon) {
            return;
        }

        const center = getPolygonCentroid(object.polygon);
        const vertices = object.polygon.map((point) => ({
            x: point.x - center.x,
            y: point.y - center.y
        }));

        const body = scene.matter.add.fromVertices(
            offsetX + object.x + center.x,
            offsetY + object.y + center.y,
            vertices,
            {
                isStatic: true,
                friction: 0,
                frictionStatic: 0,
                restitution: 0,
                label: `Tiled object ${object.id}`
            },
            true
        );

        if (!body) {
            throw new Error(
                `Não foi possível criar a colisão do polígono Tiled ${object.id}.`
            );
        }

        bodies.push(body);
    });

    if (bodies.length === 0) {
        throw new Error('A camada "Colisoes" não contém formas válidas.');
    }

    return bodies;
}
