<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $subject }}</title>
</head>
<body style="margin:0; padding:0; background-color:#f5f1e8; color:#14213d; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
    <div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">
        {{ $preview_text }}
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f5f1e8;">
        <tr>
            <td align="center" style="padding:32px 16px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;">
                    <tr>
                        <td style="padding:0 0 16px; text-align:center; font-size:12px; line-height:18px; letter-spacing:0.08em; text-transform:uppercase; color:#6b7280;">
                            Church export ready
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color:#ffffff; border-radius:28px; overflow:hidden; box-shadow:0 20px 50px rgba(15, 23, 42, 0.08);">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td style="height:7px; background-color:#14532D;"></td>
                                </tr>
                                <tr>
                                    <td style="padding:36px 40px 20px;">
                                        <div style="padding:0 0 12px; font-size:12px; line-height:18px; letter-spacing:0.08em; text-transform:uppercase; color:#14532D;">
                                            Export complete
                                        </div>
                                        <div style="padding:0 0 14px; font-size:34px; line-height:40px; font-weight:700; color:#0f172a; letter-spacing:-0.03em;">
                                            {{ $church_name }} data export
                                        </div>
                                        <div style="padding:0 0 28px; font-size:16px; line-height:28px; color:#334155;">
                                            Hi {{ $requested_by_name }}, your export has been prepared and is ready to download. The secure link below expires on {{ $expires_at_human }}.
                                        </div>
                                        <div style="padding:0 0 12px;">
                                            <a href="{{ $download_url }}" style="display:inline-block; padding:15px 24px; border-radius:999px; background-color:#14532D; color:#ffffff; font-size:15px; font-weight:600; line-height:15px; text-decoration:none;">
                                                Download export
                                            </a>
                                        </div>
                                        <div style="padding:0; font-size:13px; line-height:21px; color:#64748b;">
                                            This secure link requires you to sign in and expires automatically. If the button does not work, use this URL:<br>
                                            <a href="{{ $download_url }}" style="color:#14532D; text-decoration:none;">{{ $download_url }}</a>
                                        </div>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
