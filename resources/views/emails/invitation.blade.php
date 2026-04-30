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

    @php
        $churchInitials = collect(preg_split('/\s+/', trim($church_name)) ?: [])
            ->filter()
            ->take(2)
            ->map(fn (string $segment): string => strtoupper(substr($segment, 0, 1)))
            ->join('');
    @endphp

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f5f1e8;">
        <tr>
            <td align="center" style="padding:32px 16px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;">
                    <tr>
                        <td style="padding:0 0 16px; text-align:center; font-size:12px; line-height:18px; letter-spacing:0.08em; text-transform:uppercase; color:#6b7280;">
                            Invitation from {{ $church_name }}
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color:#ffffff; border-radius:28px; overflow:hidden; box-shadow:0 20px 50px rgba(15, 23, 42, 0.08);">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td style="height:7px; background-color:{{ $primary_color }};"></td>
                                </tr>
                                <tr>
                                    <td style="padding:36px 40px 20px;">
                                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                            <tr>
                                                <td align="left" style="padding:0 0 24px;">
                                                    @if ($logo_url)
                                                        <img src="{{ $logo_url }}" alt="{{ $church_name }} logo" style="display:block; max-width:180px; max-height:56px; width:auto; height:auto; border:0;">
                                                    @else
                                                        <div style="display:inline-block; min-width:56px; padding:16px 18px; border-radius:18px; background-color:{{ $secondary_color }}; color:{{ $primary_color }}; font-size:20px; font-weight:700; letter-spacing:0.04em;">
                                                            {{ $churchInitials !== '' ? $churchInitials : 'EK' }}
                                                        </div>
                                                    @endif
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding:0 0 12px; font-size:12px; line-height:18px; letter-spacing:0.08em; text-transform:uppercase; color:{{ $primary_color }};">
                                                    You're invited
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding:0 0 14px; font-size:34px; line-height:40px; font-weight:700; color:#0f172a; letter-spacing:-0.03em;">
                                                    Join {{ $church_name }}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding:0 0 28px; font-size:16px; line-height:28px; color:#334155;">
                                                    {!! $body_html !!}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding:0 0 12px;">
                                                    <a href="{{ $accept_url }}" style="display:inline-block; padding:15px 24px; border-radius:999px; background-color:{{ $primary_color }}; color:#ffffff; font-size:15px; font-weight:600; line-height:15px; text-decoration:none;">
                                                        Accept invitation
                                                    </a>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding:0; font-size:13px; line-height:21px; color:#64748b;">
                                                    Secure link: <a href="{{ $accept_url }}" style="color:{{ $primary_color }}; text-decoration:none;">{{ $accept_url }}</a>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                @if ($note)
                                    <tr>
                                        <td style="padding:0 40px 20px;">
                                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#faf7f2; border-radius:20px;">
                                                <tr>
                                                    <td style="border-left:4px solid {{ $primary_color }}; padding:18px 20px;">
                                                        <div style="font-size:12px; line-height:18px; letter-spacing:0.08em; text-transform:uppercase; color:#64748b; padding-bottom:8px;">
                                                            Note from {{ $inviter_name }}
                                                        </div>
                                                        <div style="font-size:15px; line-height:25px; color:#334155;">
                                                            {!! nl2br($note) !!}
                                                        </div>
                                                    </td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
                                @endif
                                <tr>
                                    <td style="padding:0 40px 36px;">
                                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fcfbf8; border:1px solid #ebe5d8; border-radius:20px;">
                                            <tr>
                                                <td style="padding:18px 20px;">
                                                    <div style="font-size:12px; line-height:18px; letter-spacing:0.08em; text-transform:uppercase; color:#64748b; padding-bottom:12px;">
                                                        Invitation details
                                                    </div>
                                                    <div style="font-size:14px; line-height:24px; color:#334155;">
                                                        <strong style="color:#0f172a;">Church:</strong> {{ $church_name }}<br>
                                                        <strong style="color:#0f172a;">Invited by:</strong> {{ $inviter_name }}<br>
                                                        <strong style="color:#0f172a;">Sent to:</strong> {{ $invitee_first_name }}
                                                    </div>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:18px 18px 0; text-align:center; font-size:12px; line-height:20px; color:#6b7280;">
                            If the button does not work, copy and paste the secure link above into your browser.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
