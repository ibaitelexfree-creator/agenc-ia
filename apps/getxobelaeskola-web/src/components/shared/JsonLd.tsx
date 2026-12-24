
import React from 'react';
import { escapeJsonLd } from '@/lib/security/privacy-sanitizer';

interface JsonLdProps {
    data: any;
}

export default function JsonLd({ data }: JsonLdProps) {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: escapeJsonLd(data) }}
        />
    );
}
