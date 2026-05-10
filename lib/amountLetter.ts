export function numberToWords(num: number): string {
    const units = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf"];
    const teens = ["dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
    const tens = ["", "dix", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante-dix", "quatre-vingt", "quatre-vingt-dix"];
    const scales = ["", "mille", "million", "milliard", "billion"];

    if (num === 0) return "zéro";

    function convertChunk(chunk: number): string {
        const words: string[] = [];
        if (chunk >= 100) {
            const hundred = Math.floor(chunk / 100);
            if (hundred !== 1) {
                words.push(units[hundred]);
            }
            words.push("cent");
            chunk %= 100;
        }
        if (chunk >= 20) {
            words.push(tens[Math.floor(chunk / 10)]);
            chunk %= 10;
            if (chunk === 1 && Math.floor(chunk / 10) !== 8 && Math.floor(chunk / 10) !== 9) {
                words.push("et");
            }
        } else if (chunk >= 10) {
            words.push(teens[chunk - 10]);
            chunk = 0;
        }
        if (chunk > 0 && chunk < 10) {
            words.push(units[chunk]);
        }
        return words.join(" ");
    }

    function convertFullNumber(num: number): string {
        if (num === 0) return "";

        const words: string[] = [];
        let scaleIndex = 0;

        while (num > 0) {
            const chunk = num % 1000;
            if (chunk !== 0) {
                let chunkWords = convertChunk(chunk);
                if (scales[scaleIndex] !== "") {
                    if (scaleIndex === 1 && chunk === 1) {
                        // Cas spécial pour "mille" : on ne dit pas "un mille"
                        chunkWords = scales[scaleIndex];
                    } else {
                        chunkWords += " " + scales[scaleIndex];
                    }
                }
                words.unshift(chunkWords);
            }
            num = Math.floor(num / 1000);
            scaleIndex++;
        }

        return words.join(" ");
    }

    const integerPart = Math.floor(num);
    const decimalPart = Math.round((num - integerPart) * 100);

    const integerWords = convertFullNumber(integerPart);
    const decimalWords = convertFullNumber(decimalPart);

    if (decimalPart > 0) {
        return `${integerWords} virgule ${decimalWords}`;
    } else {
        return integerWords;
    }
}