

# Flux 2 Pro jako alternatywny provider obrazow z auto-fallbackiem

## Co sie zmieni

Gdy Gemini (obecny provider) zwroci blad (500, 429, 402 lub brak obrazu w odpowiedzi), system automatycznie sprobuje wygenerowac obraz przez **Flux 2 Pro** (via fal.ai API) zanim zwroci blad uzytkownikowi. Uzytkownik nie musi nic zmieniac - fallback dziala transparentnie.

## Wymagania

**Nowy secret:** `FAL_KEY` - klucz API z platformy fal.ai (https://fal.ai/dashboard/keys). Zostaniesz poproszony o jego podanie.

## Jak to bedzie dzialac

```text
Uzytkownik generuje obraz
        |
        v
  Gemini (obecny provider)
        |
   Sukces? ----TAK----> Zwroc obraz
        |
       NIE (blad 429/500/brak obrazu)
        |
        v
  Flux 2 Pro (fallback via fal.ai)
        |
   Sukces? ----TAK----> Zwroc obraz
        |
       NIE
        |
        v
  Zwroc blad + refund kredytow
```

## Szczegoly techniczne

### 1. Nowy secret
- Dodanie `FAL_KEY` do sekretow projektu

### 2. Edge Function `generate-image/index.ts`
- Wyodrebnienie logiki Gemini do funkcji `generateWithGemini()`
- Dodanie nowej funkcji `generateWithFlux(prompt, imageSize)` ktora:
  - Wysyla `POST https://fal.run/fal-ai/flux-2-pro` z headerem `Authorization: Key FAL_KEY`
  - Body: `{ prompt, image_size: "landscape_16_9" }`
  - Odbiera URL obrazu z `response.images[0].url`
- Logika fallback: jesli Gemini zwroci blad (nie 401/402 po stronie uzytkownika), proba przez Flux
- Logowanie providera w odpowiedzi (`provider: 'gemini' | 'flux'`)
- Flux nie wspiera edycji obrazu (sourceImageUrl) - fallback tylko dla text-to-image

### 3. Ograniczenia fallbacku
- Fallback **nie** uruchamia sie przy bledach uzytkownika (401, 402 insufficient credits, 400 bad prompt)
- Fallback **uruchamia sie** przy: 429 rate limit, 500 server error, brak obrazu w odpowiedzi, timeout
- Flux nie wspiera image editing - przy sourceImageUrl fallback jest pomijany

### 4. Bez zmian w UI
- Uzytkownik nie widzi zmiany providera - wszystko dzieje sie na backendzie
- Odpowiedz zawiera pole `provider` informujace ktory model wygenerowa obraz (do celow diagnostycznych)

