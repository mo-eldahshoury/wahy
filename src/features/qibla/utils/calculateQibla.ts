import type{Coordinates}from '@/types';export function calculateQibla({latitude,longitude}:Coordinates){const r=Math.PI/180,p1=latitude*r,p2=21.4225*r,d=(39.8262-longitude)*r;return (Math.atan2(Math.sin(d)*Math.cos(p2),Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(d))/r+360)%360}

/** المسافة إلى الكعبة بالكيلومتر (Haversine) */
export function distanceToKaaba({ latitude, longitude }: Coordinates) {
    const r = Math.PI / 180;
    const h =
        Math.sin(((21.4225 - latitude) * r) / 2) ** 2 +
        Math.cos(latitude * r) * Math.cos(21.4225 * r) * Math.sin(((39.8262 - longitude) * r) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
}
