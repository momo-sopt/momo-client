import { expect, test } from "vitest";
import { request } from "@/shared/api/apiClient";

function fakeServer(status: number, body: unknown) {
  return {
    adapter: "fetch" as const,
    env: { fetch: async () => Response.json(body, { status }) },
  };
}

test("정상 응답이면 data의 items를 꺼낼 수 있다", async () => {
  const items = [{ concertId: 1, title: "모모 콘서트" }];

  const data = await request<{ items: typeof items }>({
    url: "/v1/concerts",
    ...fakeServer(200, {
      status: 200,
      code: "SUCCESS",
      message: "요청에 성공했습니다.",
      data: { items },
    }),
  });

  expect(data.items).toEqual(items);
});

test("HTTP 400이면 상태, 에러 코드, 메시지를 전달한다", async () => {
  const promise = request({
    url: "/v1/concerts",
    ...fakeServer(400, {
      status: 400,
      code: "INVALID_YEAR_MONTH",
      message: "조회 연월 형식이 올바르지 않습니다.",
      data: null,
    }),
  });

  await expect(promise).rejects.toMatchObject({
    status: 400,
    code: "INVALID_YEAR_MONTH",
    message: "조회 연월 형식이 올바르지 않습니다.",
  });
});

test("HTML이 200으로 오면 INVALID_RESPONSE로 처리한다", async () => {
  const html = "<!doctype html><html><body>MOMO</body></html>";

  const promise = request({
    url: "/v1/concerts",
    adapter: "fetch",
    env: {
      fetch: async () =>
        new Response(html, {
          status: 200,
          headers: { "Content-Type": "text/html" },
        }),
    },
  });

  await expect(promise).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
});
