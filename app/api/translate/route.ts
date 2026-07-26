import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const { text, targetLang } = await request.json();

        if (!text) {
            return NextResponse.json({ error: 'Text is required' }, { status: 400 });
        }

        // Utiliser l'API Google Translate (gratuite)
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

        const response = await fetch(url);
        const data = await response.json();

        // Extraire le texte traduit
        let translatedText = '';
        if (data && data[0]) {
            translatedText = data[0].map((item: any) => item[0]).join('');
        }

        return NextResponse.json({ translatedText });
    } catch (error) {
        console.error('Translation error:', error);
        return NextResponse.json(
            { error: 'Translation failed' },
            { status: 500 }
        );
    }
}