# Borrowing a list

Why can Python print `scores` after passing it to `total`? Follow the same call in Rust to see who owns the numbers while the function reads them.

## 🔗 Trace the call

1. Open [Borrowing a list](https://oxidise.dev/#/learn/borrowing) and select **Open in editor**. You can also paste [the Python example](../examples/borrowing.py) into a local workspace.
2. Turn on **Link lines** and select `result = total(scores)` on Python line 5. Look for the orange mark on Rust line 7.
3. Select **Explain**. Compare the argument at the call site with the parameter in the function.

| Rust | What to look for |
| --- | --- |
| `let result = total(&scores);` | The caller owns a vector. The `&` lets the function read its contents while the caller keeps ownership. |
| `fn total(scores: &[i64]) -> i64` | The parameter accepts a shared slice, a view of a sequence of 64-bit integers. |
| `scores.iter().sum()` | Rust reads each number through the slice and returns their sum. |

## 🧠 Follow the numbers

Select **Memory**. Use the right arrow in the panel to advance one step at a time.

| Step | What happens |
| --- | --- |
| Before the call | The vector in `main` points to one buffer containing `12`, `18` and `20`. The diagram illustrates capacity. |
| Inside total() | Follow the solid owner line and dashed borrow line. Both reach the same three cells. The slice needs only a pointer and a length. |
| After the call | The borrow ends. The caller receives `50` and can still print the vector. Rust frees the buffer when the owner goes out of scope. |

![Inside total(), the orange vector owner and cyan shared slice point to one buffer containing 12, 18 and 20.](borrow.png)

## 🧪 Try an edit

Change `20` to `25` in Python. Find `vec![12, 18, 25]` in Rust and check the prediction in **Explain**.

```text
55
[12, 18, 25]
```

The second line shows that the caller still has all three scores. To test the edit, [start the playground locally](../README.md#fresh-windows-setup), open the same example on localhost, repeat the edit and press **Ctrl+Enter**. Check **Output** for both runs. **Outputs match** means the two programs printed the same text for this input.

The hosted playground shows **Run options** with instructions for running locally. **Test cases** lists recorded results for the original examples. A recorded result covers the version that was tested.

## 🛠 Recover from an error

Delete the colon after `-> int` on line 1. Read the diagnostic, then restore the colon with **Ctrl+Z**. Once translation recovers, select the call again and check that the Rust highlight follows it.

[Supported Python features](../README.md#what-translates) · [CLI walkthrough](../README.md#cli) · [Contribute a correction](../CONTRIBUTING.md)
