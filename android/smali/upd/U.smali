.class public final Lupd/U;
.super Ljava/lang/Object;
.source "U.java"

# 새 버전 받기 (모든 앱 공통) — 앱 안에서 바로 설치하는 기능은 뺐음(12/07, Play 프로텍트 차단 때문)
#  browser(activity, "owner/repo") : 브라우저로 최신 릴리스 페이지 열기
#  size(context, uri)              : 고른 파일 크기(바이트, 모르면 -1) — 백업 불러오기 크기 확인용
#  clean(context)                  : 예전 버전이 받아 둔 업데이트 파일 지우기
#  onResult(activity, code)        : 예전 호환용(아무것도 안 함)

.field static url:Ljava/lang/String;
.field static volatile ready:Z

.method public static file(Landroid/content/Context;)Ljava/io/File;
    .locals 3
    new-instance v0, Ljava/io/File;
    invoke-virtual {p0}, Landroid/content/Context;->getCacheDir()Ljava/io/File;
    move-result-object v1
    const-string v2, "upd"
    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V
    new-instance v1, Ljava/io/File;
    const-string v2, "update.apk"
    invoke-direct {v1, v0, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V
    return-object v1
.end method

.method public static clean(Landroid/content/Context;)V
    .locals 1
    const/4 v0, 0x0
    sput-boolean v0, Lupd/U;->ready:Z
    :try_start_0
    invoke-static {p0}, Lupd/U;->file(Landroid/content/Context;)Ljava/io/File;
    move-result-object v0
    invoke-virtual {v0}, Ljava/io/File;->delete()Z
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0
    :catch_0
    return-void
.end method

.method public static onResult(Landroid/app/Activity;I)V
    .locals 0
    return-void
.end method

.method public static browser(Landroid/app/Activity;Ljava/lang/String;)V
    .locals 3
    sget-object v0, Lupd/U;->url:Ljava/lang/String;
    if-nez v0, :has
    new-instance v0, Ljava/lang/StringBuilder;
    const-string v1, "https://github.com/"
    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V
    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    const-string v1, "/releases/latest"
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v0
    :has
    :try_start_0
    invoke-static {v0}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;
    move-result-object v0
    new-instance v1, Landroid/content/Intent;
    const-string v2, "android.intent.action.VIEW"
    invoke-direct {v1, v2, v0}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V
    const-string v2, "android.intent.category.BROWSABLE"
    invoke-virtual {v1, v2}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;
    invoke-virtual {p0, v1}, Landroid/app/Activity;->startActivity(Landroid/content/Intent;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0
    :catch_0
    return-void
.end method

.method public static size(Landroid/content/Context;Landroid/net/Uri;)J
    .locals 8
    const-wide/16 v0, -0x1
    :try_start_0
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;
    move-result-object v2
    move-object v3, p1
    const/4 v4, 0x1
    new-array v4, v4, [Ljava/lang/String;
    const-string v5, "_size"
    const/4 v6, 0x0
    aput-object v5, v4, v6
    const/4 v5, 0x0
    const/4 v6, 0x0
    const/4 v7, 0x0
    invoke-virtual/range {v2 .. v7}, Landroid/content/ContentResolver;->query(Landroid/net/Uri;[Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;Ljava/lang/String;)Landroid/database/Cursor;
    move-result-object v2
    if-eqz v2, :end
    invoke-interface {v2}, Landroid/database/Cursor;->moveToFirst()Z
    move-result v3
    if-eqz v3, :close
    const/4 v3, 0x0
    invoke-interface {v2, v3}, Landroid/database/Cursor;->isNull(I)Z
    move-result v4
    if-nez v4, :close
    invoke-interface {v2, v3}, Landroid/database/Cursor;->getLong(I)J
    move-result-wide v0
    :close
    invoke-interface {v2}, Landroid/database/Cursor;->close()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :end
    :end
    return-wide v0
.end method
