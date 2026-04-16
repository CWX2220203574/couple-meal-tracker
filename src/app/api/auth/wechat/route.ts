import { NextResponse } from "next/server";

export async function GET() {
  const appId = process.env.WECHAT_APP_ID;
  const redirectUri = process.env.WECHAT_REDIRECT_URI;
  if (!appId || !redirectUri) {
    return NextResponse.redirect(new URL("/profile?error=missing_wechat_env", process.env.APP_BASE_URL ?? "http://localhost:3000"));
  }

  const state = Math.random().toString(36).slice(2, 10);
  const url =
    `https://open.weixin.qq.com/connect/oauth2/authorize?appid=${encodeURIComponent(appId)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    "&response_type=code&scope=snsapi_userinfo" +
    `&state=${encodeURIComponent(state)}#wechat_redirect`;

  return NextResponse.redirect(url);
}
