{{ $subject }}

{{ $preview_text }}

Hi {{ $invitee_first_name }},

{!! trim(strip_tags($body_html)) !!}

Accept this invitation:
{{ $accept_url }}

@if ($note)
Note from {{ $inviter_name }}:
{!! strip_tags($note) !!}

@endif
Church: {{ $church_name }}
Invited by: {{ $inviter_name }}
