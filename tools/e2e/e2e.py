# Drives the two-site flow in Chrome. Needs: pip install playwright && playwright install chromium
import asyncio, os
from playwright.async_api import async_playwright

LOG = os.path.join(os.environ.get("E2E_DIR", "."), "site.log")

def partner_requests():
    return len(open(LOG).read().splitlines()) if os.path.exists(LOG) else 0

async def ask(page, answer, question="Is it safe to pay the seller of the smartphone?"):
    await page.goto("http://localhost:8081/", wait_until="networkidle")
    await page.wait_for_timeout(1200)
    before = partner_requests()
    await page.fill("#ns-input", question)
    await page.press("#ns-input", "Enter")
    await page.wait_for_selector(".ns-consent-actions button", timeout=20000)
    card = " ".join((await page.text_content(".ns-consent")).split())
    assert partner_requests() == before, "The partner was contacted before the visitor answered."
    for button in await page.query_selector_all(".ns-consent-actions button"):
        if (await button.text_content()).strip() == answer:
            await button.click()
            break
    await page.wait_for_timeout(5000)
    bots = await page.query_selector_all("#ns-msgs .ns-msg.bot")
    return card, " ".join((await bots[-1].text_content()).split()), partner_requests() - before

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
        page = await browser.new_page()
        card, reply, contacted = await ask(page, "Allow")
        print("Consent card:", card[:300])
        print("After Allow, partner requests:", contacted)
        assert "LIKELY SCAM" in reply, reply
        print("Verdict came back: LIKELY SCAM")
        card, reply, contacted = await ask(await browser.new_page(), "Allow", "Is the front desk job in Lekki real? Should I apply?")
        print("Job consent card:", card[:200])
        assert "LIKELY SCAM" in reply, reply
        print("Job post verdict came back: LIKELY SCAM")
        card, reply, contacted = await ask(await browser.new_page(), "Decline")
        assert contacted == 0, "The partner was contacted after Decline."
        print("After Decline, partner requests: 0")
        for line in open(LOG).read().splitlines():
            assert '"authorization":true' not in line, "An Authorization header reached the partner."
        print("No Authorization header ever reached the partner. PASS")
        await browser.close()

asyncio.run(main())
