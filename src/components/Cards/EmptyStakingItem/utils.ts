function hexToHSL(hex: string): { h: number; s: number; l: number } {
    // Remove o # se estiver presente
    const cleanHex = hex.replace('#', '');
    const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
    const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
    const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

    // Calcula os valores máximos e mínimos
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);

    let h = 0,
        s = 0,
        l = (max + min) / 2;

    if (max !== min) {
        const delta = max - min;
        s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

        switch (max) {
            case r:
                h = (g - b) / delta + (g < b ? 6 : 0);
                break;
            case g:
                h = (b - r) / delta + 2;
                break;
            case b:
                h = (r - g) / delta + 4;
                break;
        }
        h /= 6;
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
}

export function getTextColorForBackground(hex: string): string {
    const { l } = hexToHSL(hex); // Obtemos o lightness da cor

    // Se o lightness for maior que 50%, consideramos a cor como clara
    return l > 30 ? 'black' : 'white';
}
