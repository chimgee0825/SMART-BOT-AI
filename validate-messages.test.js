
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  validateMessages
} = require("./src/utils/validate-messages");

test("Зөв мессежийг хүлээн авна", () => {
  const result = validateMessages([
    {
      role: "user",
      content: "Сайн байна уу?"
    }
  ]);

  assert.deepEqual(result, [
    {
      role: "user",
      content: "Сайн байна уу?"
    }
  ]);
});

test("Хоосон мессежийг хориглоно", () => {
  assert.throws(
    () => validateMessages([]),
    /messages массив шаардлагатай/
  );
});

test("Буруу role-ийг хориглоно", () => {
  assert.throws(
    () => validateMessages([
      {
        role: "system",
        content: "Тест"
      }
    ]),
    /role буруу/
  );
});

test("Хоосон content-ийг хориглоно", () => {
  assert.throws(
    () => validateMessages([
      {
        role: "user",
        content: "   "
      }
    ]),
    /урт буруу/
  );
});

test("Зөв assistant мессежийг хүлээн авна", () => {
  const result = validateMessages([
    {
      role: "assistant",
      content: "Сайн уу!"
    }
  ]);

  assert.equal(result[0].role, "assistant");
});

