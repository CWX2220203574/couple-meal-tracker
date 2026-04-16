import { NextRequest, NextResponse } from "next/server";
import { isAllowedOpenid, setSession } from "@/lib/auth";

type WechatToken = {
  access_token: string;
  openid: string;
};

type WechatUserInfo = {
  openid: string;
  nickname?: string;
  headimgurl?: string;
};

export async function GET(req: NextRequest) {
  return NextResponse.json(
    { error: "wechat_login_disabled", message: "已切换为账号密码登录，请使用 /login 或 /register" },
    { status: 410 }
  );
}

/*
Legacy WeChat OAuth implementation (disabled after switching to username/password login).

  const code = req.nextUrl.searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL("/profile?error=missing_code", req.url));

  const appId = process.env.WECHAT_APP_ID;
  const appSecret = process.env.WECHAT_APP_SECRET;
  if (!appId || !appSecret) return NextResponse.redirect(new URL("/profile?error=missing_secret", req.url));

  const tokenResp = await fetch(
    `https://api.weixin.qq.com/sns/oauth2/access_token?appid=${appId}&secret=${appSecret}&code=${code}&grant_type=authorization_code`
  );
  const tokenData = (await tokenResp.json()) as WechatToken & { errcode?: number };
  if (!tokenData.openid || !tokenData.access_token) {
    return NextResponse.redirect(new URL("/profile?error=token_failed", req.url));
  }

  if (!isAllowedOpenid(tokenData.openid)) {
    return NextResponse.redirect(new URL("/profile?error=forbidden", req.url));
  }

  const userResp = await fetch(
    `https://api.weixin.qq.com/sns/userinfo?access_token=${tokenData.access_token}&openid=${tokenData.openid}&lang=zh_CN`
  );
  const userData = (await userResp.json()) as WechatUserInfo;
  await setSession({
    userId: tokenData.openid,
    username: userData.nickname ?? "wechat_user",
    nickname: userData.nickname ?? "微信用户",
    avatarUrl: userData.headimgurl
  });

  return NextResponse.redirect(new URL("/", req.url));
}
*/
