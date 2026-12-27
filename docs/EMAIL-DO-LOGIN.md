# E-mail do login (v30.35)

O jogo cria conta com e-mail e senha pelo Supabase Auth. O e-mail padrão do Supabase **só entrega para a equipe do projeto**, então
o envio para os jogadores precisa de um SMTP próprio. A opção sem custo e sem domínio é o Gmail da Amplitude Lab (uns 500 e-mails por dia).
Se um dia houver domínio, dá para trocar por um serviço como Resend ou Brevo nos mesmos campos, sem mexer no jogo.

## Ligar (só o dono, uma vez)

1. No Google da conta que vai enviar: ligar a verificação em duas etapas e criar uma **senha de app** em https://myaccount.google.com/apppasswords. São 16 letras. Ela não entra no repositório nem em conversa.
2. No Supabase, projeto `quebrada-z-br`: https://supabase.com/dashboard/project/wjjuuqvdttjuzsgqueuj/auth/smtp, ligar o SMTP próprio:
   - Sender email: o mesmo Gmail. Sender name: `Quebrada Z`
   - Host `smtp.gmail.com`, porta `465`
   - Username: o mesmo Gmail. Password: a senha de app, sem espaços
3. Em https://supabase.com/dashboard/project/wjjuuqvdttjuzsgqueuj/auth/rate-limits, e-mails por hora: `100` (vem em 30).
4. Em https://supabase.com/dashboard/project/wjjuuqvdttjuzsgqueuj/auth/templates, trocar os dois modelos abaixo.

## Confirm sign up

Assunto: `{{ .Token }} é o seu código do Quebrada Z`

```html
<h2>Falta pouco para entrar na quebrada</h2>
<p>Digite este código no jogo para confirmar a sua conta:</p>
<p style="font-size:30px;letter-spacing:6px"><b>{{ .Token }}</b></p>
<p>Ou <a href="{{ .ConfirmationURL }}">toque aqui para confirmar e abrir o jogo</a>.</p>
<p>Não foi você? É só ignorar este e-mail: sem confirmar, a conta não funciona.</p>
```

## Reset password

Assunto: `{{ .Token }} é o código da sua senha nova`

```html
<h2>Criar uma senha nova</h2>
<p>Digite este código no jogo:</p>
<p style="font-size:30px;letter-spacing:6px"><b>{{ .Token }}</b></p>
<p>Ou <a href="{{ .ConfirmationURL }}">toque aqui para escolher a senha nova</a>.</p>
<p>Não foi você? Ignore este e-mail. A sua senha continua a mesma.</p>
```

## Como funciona no jogo

- Telas e textos: `CONTA` no index.html (tools/patches/v30.35-conta-email/conta.js). Só `fetch` para `/auth/v1`: signup, verify, resend, recover, user e token.
- Idade e telefone vão no cadastro e o banco guarda em `conta_dados` (supabase/migrations/v30_35_conta_email.sql). Ninguém lê pelo jogo.
- Mesmo e-mail do Google e do cadastro: é a mesma conta. Quem entrou pelo Google cria uma senha em ESQUECI A SENHA.
