const {test,expect}=require('@playwright/test');
test.setTimeout(90000);
test('responsive home and difficulty filters',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('./');await expect(page.locator('.lesson')).toHaveCount(30);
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
 await page.goto('./');await expect(page.locator('.lesson')).toHaveCount(30);await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/yoyaku/sw.js'),{},{timeout:60000});await context.setOffline(true);await page.reload();await expect(page.locator('.lesson')).toHaveCount(30);await page.getByRole('button',{name:/ツバメのすのひみつ/}).click();await expect(page.getByRole('heading',{name:'よむ',exact:true})).toBeVisible();await context.setOffline(false);
});

test('genre filters and story-specific roles and feedback',async({page})=>{
 await page.goto('./');await page.getByRole('group',{name:'文章の種類でえらぶ'}).getByRole('button',{name:'物語文',exact:true}).click();await expect(page.locator('.lesson')).toHaveCount(3);await page.getByRole('button',{name:/ぼうしをさがして/}).click();
 for(const [pi,role] of [[1,'きっかけ'],[2,'出来事・変化'],[3,'結末']])await page.getByRole('group',{name:'段落 '+pi+' の役割'}).getByRole('button',{name:role,exact:true}).click();
 await page.getByRole('button',{name:'こたえ合わせ'}).click();await expect(page.getByText('ぜんぶ正解！')).toBeVisible();await page.getByRole('button',{name:'つぎへ'}).click();
 for(const pi of [1,2,3])await page.getByRole('group',{name:'段落 '+pi+' の大事な出来事'}).getByRole('button').first().click();
 await page.getByRole('button',{name:'大事な出来事の例を確かめる'}).click();await expect(page.getByText('選ぶ理由：',{exact:true})).toHaveCount(3);
 await page.getByRole('button',{name:'つぎへ'}).click();await page.getByRole('button',{name:'つぎへ'}).click();await page.locator('#summary').fill('ぼうしをなくしたそうたは、ゆいといっしょにさがして見つけ、ゆいにお礼を言った。');await page.getByRole('button',{name:'つぎへ'}).click();await expect(page.getByText('主人公ときっかけが分かる',{exact:true})).toBeVisible();
});
test('length challenge independent sessions and longer printable writing space',async({page})=>{
 await page.goto('./');await page.getByRole('button',{name:'文字数チャレンジ',exact:true}).click();await expect(page.locator('.lesson')).toHaveCount(3);
 await page.getByRole('button',{name:/本の紹介カード（50字）/}).click();await page.getByRole('group',{name:'段落 1 の役割'}).getByRole('button',{name:'はじめ',exact:true}).click();await page.getByRole('button',{name:'教材一覧へ'}).click();
 await page.getByRole('button',{name:/本の紹介カード（200字）/}).click();await expect(page.getByRole('group',{name:'段落 1 の役割'}).getByRole('button',{name:'はじめ',exact:true})).toHaveAttribute('aria-pressed','false');
 await page.evaluate(()=>window.print=()=>{});await page.getByText('印刷・先生向け',{exact:true}).click();await page.getByRole('button',{name:'空欄ワークシートを印刷'}).click();await page.emulateMedia({media:'print'});await expect(page.locator('.paper-lines div')).toHaveCount(9);
 await page.emulateMedia({media:'screen'});await page.getByRole('button',{name:'教材一覧へ'}).click();await page.getByRole('button',{name:/本の紹介カード（50字）/}).click();await expect(page.getByRole('group',{name:'段落 1 の役割'}).getByRole('button',{name:/はじめ/})).toHaveAttribute('aria-pressed','true');
});

test('exam hides examples until submission, enforces length, and restores review',async({page})=>{
 await page.goto('./');await page.getByRole('button',{name:'中学受験・発展',exact:true}).click();await expect(page.locator('.lesson')).toHaveCount(3);
 await page.getByRole('button',{name:/観察記録の役割/}).click();await expect(page.getByRole('heading',{name:'自力で要約に挑戦'})).toBeVisible();
 await expect(page.getByRole('heading',{name:/模範要約/})).toHaveCount(0);
 const input=page.locator('#exam-summary'),submit=page.getByRole('button',{name:'解答を提出して見直す'});
 await input.fill('字'.repeat(99));await expect(submit).toBeDisabled();await input.fill('字'.repeat(121));await expect(submit).toBeDisabled();
 await input.fill('観察記録は、事実と自分の考えや予想を区別し、観察した条件や変化を具体的に残して、後から比較できるようにするものである。他の人の記録と確かめ合うことで、見落としに気づき、新たな疑問を生み、考えを深める手がかりになる。');
 await submit.click();await expect(page.getByRole('heading',{name:/模範要約/})).toBeVisible();await expect(page.getByRole('button',{name:'見直し完了'})).toBeDisabled();
 for(const checkbox of await page.getByRole('checkbox').all())await checkbox.check();
 await page.getByRole('button',{name:'見直し完了'}).click();await expect(page.getByRole('heading',{name:'発展問題 かんせい！'})).toBeVisible();
 await page.reload();await page.getByRole('button',{name:/観察記録の役割/}).click();await expect(page.getByRole('heading',{name:'発展問題 かんせい！'})).toBeVisible();
 await page.getByRole('button',{name:'解答を推敲する'}).click();await expect(page.getByRole('heading',{name:/模範要約/})).toHaveCount(0);await expect(input).not.toHaveValue('');
});

test('skill pathways filter existing lessons and can reset without losing records',async({page})=>{
 await page.goto('./');await expect(page.locator('.lesson')).toHaveCount(30);const group=page.getByRole('group',{name:'練習したい力'});await expect(group.getByRole('button')).toHaveCount(4);await group.getByRole('button',{name:/自分の言葉でつなぐ/}).click();await expect(page.locator('.lesson')).toHaveCount(3);await expect(page.getByRole('button',{name:/紙の橋のひみつ/})).toBeVisible();await page.getByRole('button',{name:'技能のしぼりこみを解除'}).click();await expect(page.locator('.lesson')).toHaveCount(30);
});

test('written task checks keywords and shows evidence only after submission',async({page})=>{
 await page.goto('./');await page.getByRole('button',{name:'記述問題',exact:true}).click();await expect(page.locator('.lesson')).toHaveCount(3);await page.getByRole('button',{name:/相談の進め方/}).click();await expect(page.getByRole('heading',{name:'自力で記述に挑戦'})).toBeVisible();const input=page.locator('#exam-summary'),submit=page.getByRole('button',{name:'解答を提出して見直す'});await input.fill('字'.repeat(85));await expect(submit).toBeDisabled();await expect(page.getByRole('heading',{name:'本文の根拠を確認'})).toHaveCount(0);
 await input.fill('相談では、意見の数だけで決めず、互いにそう考える理由を聞き、より多くの人が参加しやすい方法を工夫する。その方法を実際に試すことで、困っている人がいないかを確かめ、必要なら見直す。');await submit.click();await expect(page.getByRole('heading',{name:'本文の根拠を確認'})).toBeVisible();await expect(page.getByRole('heading',{name:/模範解答/})).toBeVisible();for(const c of await page.getByRole('checkbox').all())await c.check();await page.getByRole('button',{name:'見直し完了'}).click();await expect(page.getByRole('heading',{name:'発展問題 かんせい！'})).toBeVisible();
});

test('adult guide is accessible from collapsed adult settings, links back and has no sales link',async({page})=>{
 await page.goto('./');const guide=page.getByRole('link',{name:'保護者・先生向け 活用ガイドを読む'});await expect(guide).toBeHidden();await page.getByText('先生・保護者向け｜使い方と保存',{exact:true}).click();await guide.click();await expect(page).toHaveURL(/\/guide\.html$/);await expect(page.getByRole('heading',{level:1})).toBeVisible();await expect(page.getByRole('heading',{name:'家庭では、1回10〜15分から'})).toBeVisible();await expect(page.getByRole('heading',{name:'45分の授業で使うときの一例'})).toBeVisible();for(const width of [320,375,768,1024,1440]){await page.setViewportSize({width,height:850});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}expect(await page.locator('a[href^="http"],a[href*="note.com"]').count()).toBe(0);await page.getByRole('link',{name:'無料で練習を始める'}).click();await expect(page.locator('.lesson')).toHaveCount(30);
});
