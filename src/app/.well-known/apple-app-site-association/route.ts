import { NextResponse } from "next/server";

const association = {
  applinks: {
    apps: [],
    details: [
      {
        appID: "TEAMID.com.mandavpanchang.app",
        paths: ["*"],
      },
    ],
  },
};

export function GET() {
  return NextResponse.json(association, {
    headers: {
      "content-type": "application/json",
    },
  });
}
