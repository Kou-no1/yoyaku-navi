const {test,expect}=require('@playwright/test');
test.setTimeout(90000);
test('responsive home and difficulty filters',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('./');await expect(page.locator('.lesson')).toHaveCount(24);
 for(const width of [320,375,768,1024,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
 await page.getByRole('button',{name:'★ やさしい',exact:true}).click();await expect(page.locator('.lesson')).toHaveCount(8);
 await page.getByRole('searchbox').fill('ツバメ');await expect(page.locator('.lesson')).toHaveCount(1);expect(errors).toEqual([]);
});
test('five steps, saved completion, print layout and PDF',async({page})=>{
 await page.goto('./');await page.getByRole('button',{name:/ツバメのすのひみつ/}).click();
 await page.getByRole('group',{name:'段落 1 の役割'}).getByRole('button',{name:'はじめ',exact:true}).click();
 await page.getByRole('group',{name:'段落 2 の役割'}).getByRole('button',{name:'おわり',exact:true}).click();
 await page.getByRole('button',{name:'こたえ合わせ'}).click();await expect(page.getByText('ぜんぶ正解！')).toBeVisible();
 await page.getByRole('button',{name:'つぎへ'}).click();
 for(const pi of [1,2])await page.getByRole('group',{name:'段落 '+pi+' の中心文'}).getByRole('button').first().click();
 await page.getByRole('button',{name:'つぎへ'}).click();await page.getByRole('button',{name:'つぎへ'}).click();
 await page.locator('#summary').fill('ツバメは春に日本にやってくる鳥で、てきから卵やひなを守るために、人の近くに巣を作る。');
 await page.getByRole('button',{name:'つぎへ'}).click();for(const checkbox of await page.getByRole('checkbox').all())await checkbox.check();
 await page.getByRole('button',{name:'かんせい！',exact:true}).click();await expect(page.getByRole('heading',{name:'要約、かんせい！'})).toBeVisible();
 await page.reload();await page.getByRole('button',{name:/ツバメのすのひみつ/}).click();await expect(page.getByRole('heading',{name:'要約、かんせい！'})).toBeVisible();
 await page.evaluate(()=>window.print=()=>{});await page.getByText('印刷・先生向け',{exact:true}).click();await page.getByRole('button',{name:'空欄ワークシートを印刷'}).click();await page.emulateMedia({media:'print'});await expect(page.locator('.print-only')).toBeVisible();await expect(page.locator('.app-shell')).toBeHidden();await expect(page.locator('.paper-lines div')).toHaveCount(6);const pdf=await page.pdf({format:'A4',printBackground:false});expect(pdf.subarray(0,4).toString()).toBe('%PDF');
});
test('custom goals and private input are not saved',async({page})=>{
 await page.goto('./');await page.getByText('先生の文章でれんしゅうする',{exact:true}).click();await page.locator('#custom').fill('校庭には大きな木があります。\n木の下で遊びます。');await page.getByRole('button',{name:'50字',exact:true}).click();await page.getByRole('button',{name:'この文章ではじめる'}).click();await expect(page.getByText('目標 50字・この画面のみ')).toBeVisible();
 expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain('校庭には大きな木');
});
test('offline reload after the worker controls this scope',async({page,context})=>{
 await page.goto('./');await expect(page.locator('.lesson')).toHaveCount(24);await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/yoyaku/sw.js'),{},{timeout:60000});await context.setOffline(true);await page.reload();await expect(page.locator('.lesson')).toHaveCount(24);await page.getByRole('button',{name:/ツバメのすのひみつ/}).click();await expect(page.getByRole('heading',{name:'よむ',exact:true})).toBeVisible();await context.setOffline(false);
});

test('genre filters and story-specific roles and feedback',async({page})=>{
 await page.goto('./');await page.getByRole('group',{name:'文章の種類でえらぶ'}).getByRole('button',{name:'物語文',exact:true}).click();await expect(page.locator('.lesson')).toHaveCount(3);await page.getByRole('button',{name:/ぼうしをさがして/}).click();
 for(const [pi,role] of [[1,'きっかけ'],[2,'出来事・変化'],[3,'結末']])await page.getByRole('group',{name:'段落 '+pi+' の役割'}).getByRole('button',{name:role,exact:true}).click();
 await page.getByRole('button',{name:'こたえ合わせ'}).click();await expect(page.getByText('ぜんぶ正解！')).toBeVisible();await page.getByRole('button',{name:'つぎへ'}).click();
 for(const pi of [1,2,3])await page.getByRole('group',{name:'段落 '+pi+' の大事な出来事'}).getByRole('button').first().click();
 await page.getByRole('button',{name:'大事な出来事の例を確かめる'}).click();await expect(page.getByText('選ぶ理由：',{exact:true})).toHaveCount(3);
 await page.getByRole('button',{name:'つぎへ'}).click();await page.getByRole('button',{name:'つぎへ'}).click();await page.locator('#summary').fill('ぼうしをなくしたそうたは、ゆいといっしょにさがして見つけ、ゆいにお礼を言った。');await page.getByRole('button',{name:'つぎへ'}).click();await expect(page.getByText('主人公ときっかけが分かる')).toBeVisible();
});
test('length challenge independent sessions and longer printable writing space',async({page})=>{
 await page.goto('./');await page.getByRole('button',{name:'文字数チャレンジ',exact:true}).click();await expect(page.locator('.lesson')).toHaveCount(3);
 await page.getByRole('button',{name:/本の紹介カード（50字）/}).click();await page.getByRole('group',{name:'段落 1 の役割'}).getByRole('button',{name:'はじめ',exact:true}).click();await page.getByRole('button',{name:'教材一覧へ'}).click();
 await page.getByRole('button',{name:/本の紹介カード（200字）/}).click();await expect(page.getByRole('group',{name:'段落 1 の役割'}).getByRole('button',{name:'はじめ',exact:true})).toHaveAttribute('aria-pressed','false');
 await page.evaluate(()=>window.print=()=>{});await page.getByText('印刷・先生向け',{exact:true}).click();await page.getByRole('button',{name:'空欄ワークシートを印刷'}).click();await page.emulateMedia({media:'print'});await expect(page.locator('.paper-lines div')).toHaveCount(9);
 await page.emulateMedia({media:'screen'});await page.getByRole('button',{name:'教材一覧へ'}).click();await page.getByRole('button',{name:/本の紹介カード（50字）/}).click();await expect(page.getByRole('group',{name:'段落 1 の役割'}).getByRole('button',{name:/はじめ/})).toHaveAttribute('aria-pressed','true');
});
