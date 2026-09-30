export const getDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export function getDistanceBetweenPoints(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    const a =
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
        Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

function toRadians(degrees) {
    return degrees * (Math.PI / 180);
}

export function getDistanceFromPointToLine(point, lineCoordinates) {
    if (!lineCoordinates || lineCoordinates.length < 2) {
        return Infinity;
    }

    let minDistance = Infinity;
    const [pointLng, pointLat] = point;

    for (let i = 0; i < lineCoordinates.length - 1; i++) {
        const [lng1, lat1] = lineCoordinates[i];
        const [lng2, lat2] = lineCoordinates[i + 1];

        const distance = getDistanceFromPointToLineSegment(
            pointLat, pointLng, lat1, lng1, lat2, lng2
        );

        minDistance = Math.min(minDistance, distance);
    }

    return minDistance;
}

function getDistanceFromPointToLineSegment(px, py, ax, ay, bx, by) {
    const A = px - ax;
    const B = py - ay;
    const C = bx - ax;
    const D = by - ay;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;

    let param = -1;
    if (lenSq !== 0) {
        param = dot / lenSq;
    }

    let xx, yy;

    if (param < 0) {
        xx = ax;
        yy = ay;
    } else if (param > 1) {
        xx = bx;
        yy = by;
    } else {
        xx = ax + param * C;
        yy = ay + param * D;
    }

    return getDistanceBetweenPoints(px, py, xx, yy);
}

export function findRoutesInRadius(point, routes, radiusMeters = 300) {
    if (!point || !routes) {
        return [];
    }
    const routesInRadius = [];
    for (const route of routes) {
        if (!route.geometry || route.geometry.type !== 'LineString') {
            continue;
        }
        const distance = getDistanceFromPointToLine(point, route.geometry.coordinates);
        if (distance <= radiusMeters) {
            routesInRadius.push({
                ...route,
                distanceToPoint: Math.round(distance)
            });
        }
    }
    routesInRadius.sort((a, b) => a.distanceToPoint - b.distanceToPoint);
    return routesInRadius;
}

export function extractRouteNumber(routeName) {
    if (!routeName) return 'N/A';
    const match = routeName.match(/^(\d+)/);
    return match ? match[1] : routeName;
}

export function groupRoutesByNumber(routes) {
    const grouped = {};

    for (const route of routes) {
        const routeNumber = extractRouteNumber(route.properties?.route_name || route.properties?.route_id);

        if (!grouped[routeNumber]) {
            grouped[routeNumber] = {
                number: routeNumber,
                routes: [],
                minDistance: Infinity,
                feature: route
            };
        }

        grouped[routeNumber].routes.push(route);
        if (route.distanceToPoint < grouped[routeNumber].minDistance) {
            grouped[routeNumber].minDistance = route.distanceToPoint;
            grouped[routeNumber].feature = route;
        }
    }

    return Object.values(grouped).sort((a, b) => a.minDistance - b.minDistance);
}