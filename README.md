# Prime Sound - Loja Virtual Responsiva

Projeto de loja virtual de instrumentos musicais com design minimalista inspirado na Fender.

## 📋 Requisitos Atendidos

✅ **Layout Responsivo** - Funciona perfeitamente em:
- Desktop (a partir de 1024px)
- Tablet (641px até 1023px)
- Mobile (até 640px)

✅ **Seção "Sobre a loja"** - Layout em 2 colunas:
- Coluna esquerda: Imagem da loja
- Coluna direita: Texto descritivo

✅ **Seção de produtos** - Grid de 4 produtos lado a lado no desktop:
- Imagem quadrada do produto
- Nome do produto
- Descrição
- Preço
- Botão "Adicionar ao carrinho"

✅ **Design minimalista** com acentos em vermelho Fender

## 🎨 Tecnologias

- HTML5 semântico
- CSS3 responsivo com media queries
- Imagens otimizadas com lazy loading

## 🚀 Como fazer deploy na Vercel

### Opção 1: Deploy via GitHub (Recomendado)

1. **Criar repositório GitHub**
   - Acesse github.com e faça login
   - Clique em "New repository"
   - Nome: `prime-sound` (ou outro)
   - Clique em "Create repository"

2. **Enviar seu código para GitHub**
   ```bash
   git remote add origin https://github.com/seu-usuário/prime-sound.git
   git branch -M main
   git push -u origin main
   ```

3. **Fazer Deploy na Vercel**
   - Acesse vercel.com
   - Clique em "New Project"
   - Selecione seu repositório `prime-sound`
   - Clique em "Deploy"
   - **Seu site estará ao vivo em minutos!**

### Opção 2: Deploy direto da pasta (Sem GitHub)

1. **Instale Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy da pasta**
   ```bash
   cd "c:\Users\Lucas Rezende\Desktop\2026\02\ebac\fundamentos do css responsivo\projeto-1"
   vercel
   ```

3. Siga as instruções e seu site estará no ar!

## 📱 Responsividade Testada

- ✅ Desktop 1920px
- ✅ Desktop 1440px
- ✅ Tablet 1023px
- ✅ Tablet 768px
- ✅ Mobile 640px
- ✅ Mobile 375px

## 📄 Estrutura do Projeto

```
projeto-1/
├── index.html      (Markup HTML semântico)
├── styles.css      (CSS responsivo)
└── README.md       (Este arquivo)
```

## 🎯 Seções do Site

1. **Topbar** - Informações de frete e formas de pagamento
2. **Header** - Logo, barra de busca e ações (conta, favoritos, carrinho)
3. **Navegação** - Menu de categorias
4. **Hero** - Seção destaque com CTA
5. **Sobre a loja** - Descrição da loja com imagem
6. **Vitrine** - Grid de 4 produtos
7. **Footer** - Links de atendimento e redes sociais

---

**Projeto pronto para publicação!** 🎉
