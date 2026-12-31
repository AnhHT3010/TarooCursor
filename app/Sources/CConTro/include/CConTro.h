// Hàm không công khai của macOS để đổi hình con trỏ toàn máy. Chữ ký theo CGSCursor.h của Alacatia Labs và Alex Zielenski.
#pragma once
#include <ApplicationServices/ApplicationServices.h>
#include <stdbool.h>
extern int CGSMainConnectionID(void);
extern CGError CGSCopyRegisteredCursorImages(int cid, const char *name, CGSize *size, CGPoint *hot, unsigned long *frames, CGFloat *duration, CFArrayRef *images);
extern CGError CGSRegisterCursorWithImages(int cid, const char *name, bool global, bool instantly, CGSize size, CGPoint hot, unsigned long frames, CGFloat duration, CFArrayRef images, int *seed);
