import { NextResponse } from "next/server";

const LARK_APP_ID = process.env.LARK_APP_ID;
const LARK_APP_SECRET = process.env.LARK_APP_SECRET;

async function getTenantAccessToken() {
    if (!LARK_APP_ID || !LARK_APP_SECRET) {
        throw new Error("Missing LARK_APP_ID or LARK_APP_SECRET");
    }

    const res = await fetch(
        "https://open.larksuite.com/open-apis/auth/v3/tenant_access_token/internal",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                app_id: LARK_APP_ID,
                app_secret: LARK_APP_SECRET,
            }),
        }
    );

    const data = await res.json();
    if (data.code !== 0) {
        throw new Error(`Auth Error: ${data.msg}`);
    }
    return data.tenant_access_token;
}

// Helper to resolve user (simple version assumed user_id, but usually needs lookup)
// For this MVP, we will try to send using receive_id_type="open_id" or "email" depending on format?
// Lark Send API uses `receive_id_type` query param.
// If input looks like email, use email. If mobile, use mobile?
// Defaulting to open_id for simplicity if not specified.
// We'll expose `receive_id_type` in the request.

export async function POST(req: Request) {
    try {
        const { recipient, content, receive_id_type = "open_id" } = await req.json();

        if (!recipient || !content) {
            return NextResponse.json(
                { error: "Missing recipient or content" },
                { status: 400 }
            );
        }

        // 1. Get Token
        let token;
        try {
            token = await getTenantAccessToken();
        } catch (e) {
            console.error("Token Error:", e);
            return NextResponse.json(
                { error: "Failed to get Lark Token. Check server logs/env." },
                { status: 500 }
            );
        }

        // 2. Send Message
        // Determine ID type heuristic if needed, or stick to passed type.
        // If recipient contains "@", assume email?
        let finalIdType = receive_id_type;
        if (recipient.includes("@")) finalIdType = "email";

        // Construct rich text or plain text. 
        // Content is a string (multiline). We'll use "text" msg_type.
        const url = `https://open.larksuite.com/open-apis/im/v1/messages?receive_id_type=${finalIdType}`;

        const body = {
            receive_id: recipient,
            msg_type: "text",
            content: JSON.stringify({
                text: content,
            }),
        };

        const sendRes = await fetch(url, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        });

        const sendData = await sendRes.json();

        if (sendData.code !== 0) {
            console.error("Lark Send Error:", sendData);
            return NextResponse.json(
                { error: `Lark Error: ${sendData.msg}` },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true, data: sendData.data });
    } catch (error: any) {
        console.error("API Error:", error);
        return NextResponse.json(
            { error: error.message || "Internal Server Error" },
            { status: 500 }
        );
    }
}
