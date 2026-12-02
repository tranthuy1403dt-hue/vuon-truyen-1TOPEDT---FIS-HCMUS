(function (global) {
  'use strict';

  var StoryApp = (global.StoryApp = global.StoryApp || {});
  var encodeImagePath = StoryApp.Helpers.encodeImagePath;

  var pageFiles = [
    { filename: 'bìa -00.jpg', title: 'Trang bìa: Cơ thể của bạn – Quyền của bạn' },
    { filename: 'trang-01.jpg', title: 'Trang 1: Chiếc áo chật và những ngượng ngùng' },
    { filename: 'trang-02.jpg', title: 'Trang 2: Ranh giới vô hình' },
    { filename: 'trang-03.jpg', title: 'Trang 3: Quy tắc đồ bơi (Vùng riêng tư)' },
    { filename: 'trang-04.jpg', title: 'Trang 4: Phân biệt "đụng chạm an toàn" và "không an toàn"' },
    { filename: 'trang-05.jpg', title: 'Trang 5: Chiếc bẫy của sự "thấu hiểu"' },
    { filename: 'trang-06.jpg', title: 'Trang 6: Cái bẫy mang tên "Quà tặng và sự giúp đỡ"' },
    { filename: 'trang-07.jpg', title: 'Trang 7: Kẻ săn mồi sau màn hình' },
    { filename: 'trang-08.jpg', title: 'Trang 8: Áp lực từ "sự tò mò" của bạn bè' },
    { filename: 'trang-09.jpg', title: 'Trang 9: Ranh giới trong tình cảm gà bông' },
    { filename: 'trang-10.jpg', title: 'Trang 10: Khi kẻ xâm hại là người quen' },
    { filename: 'trang-11.jpg', title: 'Trang 11: Quy tắc 3 bước: HÉT - CHẠY - KỂ' },
    { filename: 'trang-12.jpg', title: 'Trang 12: Tìm kiếm "Người lớn tin cậy"' },
    { filename: 'trang-13.jpg', title: 'Trang 13: Mạng lưới bảo vệ quanh ta' },
    { filename: 'trang-14.jpg', title: 'Trang 14: Yêu thương cơ thể đang lớn' },
    { filename: 'trang-15.jpg', title: 'Trang 15: Lời nhắn gửi cuối sách' }
  ];

  var pages = pageFiles.map(function (item, idx) {
    return {
      index: idx,
      filename: item.filename,
      title: item.title,
      url: encodeImagePath(item.filename)
    };
  });

  StoryApp.DefaultStory = {
    id: 'hanh-trinh-lon-khon-bao-ve-ban-than',
    isDefault: true,
    isCustom: false,
    title: 'Hành Trình Lớn Khôn & Bảo Vệ Bản Thân',
    subtitle: 'Cơ thể của bạn – Quyền của bạn: Hành trình lớn lên an toàn và hạnh phúc',
    author: '1TOPEDT - FIS HCMUS',
    category: 'life-skills',
    description:
      'Đồng hành cùng hai bạn học sinh THCS Minh và An khám phá những thay đổi kỳ diệu của tuổi dậy thì, xây dựng "Vòng tròn an toàn", nhận diện cạm bẫy ngoài đời lẫn trên mạng, và làm chủ Quy tắc 3 bước HÉT - CHẠY - KỂ cùng Tổng đài 111.',
    coverFilename: 'bìa -00.jpg',
    coverUrl: encodeImagePath('bìa -00.jpg'),
    totalContentPages: 15,
    pages: pages,
    completionBadge: {
      title: 'Hiệp Sĩ Bảo Vệ Bản Thân',
      icon: '🛡️🌟',
      message:
        'Xuất sắc! Bạn đã hoàn thành trọn vẹn hành trình lớn khôn, nắm vững Quy tắc Đồ Bơi, biết cách thoát cạm bẫy và ghi nhớ mạng lưới bảo vệ Tổng đài 111.'
    },
    checkpoints: [
      {
        id: 'cp-1',
        pageIndex: 3,
        type: 'mcq',
        badge: 'Chặng 1 • Quy tắc Đồ Bơi & Trực giác',
        question:
          'Nếu một người quen chỉ chạm vào vai, xoa đầu hoặc ôm eo em (không chạm vào vùng đồ bơi) nhưng em đột nhiên thấy rợn người, khó chịu và sợ hãi, em nên hiểu và làm gì?',
        options: [
          'Cố gắng chịu đựng cho lịch sự vì đó là người quen và họ không chạm vào vùng đồ bơi.',
          'Tin vào trực giác của mình: bất kỳ đụng chạm nào khiến em khó chịu hay sợ hãi đều là xâm phạm — em hoàn toàn có quyền từ chối và lùi ra xa.',
          'Im lặng bỏ qua và tự trách mình quá nhạy cảm.',
          'Chỉ cần tránh mặt họ lần sau, không cần nói gì với ai.'
        ],
        correctIndex: 1,
        explanation: {
          decodeTitle: 'Góc Giải Mã & Bài Học Kỹ Năng — Trang 2 & 3',
          whyCorrect:
            'Không chỉ vùng được đồ bơi che kín mới là vùng riêng tư! Như chị hướng dẫn đã nhấn mạnh ở Trang 3, trực giác của em chính là "chiếc chuông báo động nhạy bén nhất". Dù ở bất kỳ đâu trên cơ thể, nếu em thấy khó chịu hay sợ hãi, đó là dấu hiệu xâm phạm.',
          skillTip:
            'Hãy nhớ câu nói ở Trang 2: "Lễ phép khác với chịu đựng". Em có quyền từ chối rõ ràng ngay cả với người quen hay họ hàng nếu cảm thấy không an toàn.',
          takeaway:
            'Cơ thể của em là tài sản độc quyền của em — trực giác thấy bất an thì phải lên tiếng và giữ khoảng cách ngay!'
        }
      },
      {
        id: 'cp-2',
        pageIndex: 6,
        type: 'sequence',
        badge: 'Chặng 2 • Sắp xếp chuỗi bài học nhận diện cạm bẫy',
        question:
          'Hãy sắp xếp 4 hình ảnh sau theo đúng trình tự từ lúc học xây dựng ranh giới cá nhân đến cách nhận diện và từ chối các chiếc bẫy tinh vi trong đời sống!',
        items: [
          {
            id: 'seq1-1',
            pageIndex: 2,
            caption: 'Xây "Vòng tròn an toàn" & quyền đồng ý rõ ràng'
          },
          {
            id: 'seq1-2',
            pageIndex: 4,
            caption: 'Phân biệt đụng chạm an toàn & nhận diện "bí mật xấu"'
          },
          {
            id: 'seq1-3',
            pageIndex: 5,
            caption: 'Thoát chiếc bẫy đóng vai "người thấu hiểu" nhất thế giới'
          },
          {
            id: 'seq1-4',
            pageIndex: 6,
            caption: 'Từ chối vào không gian kín trước bẫy "quà tặng & giúp đỡ"'
          }
        ],
        explanation: {
          decodeTitle: 'Góc Giải Mã & Bài Học Kỹ Năng — Trang 2 đến Trang 6',
          whyCorrect:
            'Mạch phòng vệ đi từ nhận thức bên trong đến hành động thực tế: (1) Vẽ "Vòng tròn an toàn" của riêng mình → (2) Phân biệt đụng chạm tốt/xấu và cảnh giác với lời dặn "đừng kể với mẹ" → (3) Nhận ra kẻ xấu hay đóng vai người thấu hiểu để dụ dỗ → (4) Kiên quyết không bước vào không gian kín một mình với người khác, dù là người quen.',
          skillTip:
            'Những bí mật làm em lo sợ, đau đớn hoặc xấu hổ KHÔNG BAO GIỜ là bí mật tốt. Khi được nhờ mang đồ vào chỗ vắng hoặc hứa tặng quà riêng, hãy dừng ở ngoài cửa và báo có người nhà/bạn bè đang đợi.',
          takeaway:
            'Nhận diện sớm cạm bẫy cảm xúc và giữ nguyên tắc "không vào không gian kín một mình" là lá chắn bảo vệ cực kỳ hiệu quả.'
        }
      },
      {
        id: 'cp-3',
        pageIndex: 7,
        type: 'mcq',
        badge: 'Chặng 3 • An toàn không gian mạng',
        question:
          'Một tài khoản người lạ trên mạng xã hội khen em xinh xắn, tỏ ra rất thân thiện rồi dụ em gửi một tấm ảnh mặc đồ ở nhà với lời hứa "chỉ xem 1 giây rồi xóa ngay". Em xử lý thế nào là an toàn nhất?',
        options: [
          'Gửi nhanh 1 tấm bằng chế độ xem 1 lần vì ứng dụng sẽ tự động xóa.',
          'Trò chuyện tiếp xem người đó có thật lòng không rồi mới quyết định.',
          'Tuyệt đối không gửi ảnh riêng tư; lập tức bấm Chặn, Báo cáo tài khoản đó và kể cho bố mẹ hoặc người lớn tin cậy.',
          'Tắt điện thoại đi ngủ và giữ kín chuyện này một mình.'
        ],
        correctIndex: 2,
        explanation: {
          decodeTitle: 'Góc Giải Mã & Bài Học Kỹ Năng — Trang 7',
          whyCorrect:
            'Trên mạng Internet, "nút Xóa không bao giờ thực sự tồn tại". Chỉ cần một cú nhấn gửi đi, kẻ xấu có thể chụp màn hình, quay video hoặc lưu lại ảnh để phát tán khắp nơi hoặc dùng làm công cụ đe dọa, tống tiền.',
          skillTip:
            'Hãy dùng ngay hai nút quyền lực trên màn hình: CHẶN (Block) và BÁO CÁO (Report), chụp lại bằng chứng tin nhắn nếu cần và báo ngay cho bố mẹ hoặc thầy cô.',
          takeaway:
            'Không gửi ảnh riêng tư cho bất kỳ ai qua mạng — dù họ hứa hẹn ngọt ngào đến đâu!'
        }
      },
      {
        id: 'cp-4',
        pageIndex: 10,
        type: 'mcq',
        badge: 'Chặng 4 • Ranh giới & Phá vỡ sự im lặng',
        question:
          'Qua tình huống ranh giới trong tình cảm gà bông (Trang 9) và tình huống bị người quen ôm chặt khiến em sợ hãi trong bữa tiệc gia đình (Trang 10), nguyên tắc cốt lõi nào giúp em tự bảo vệ mình?',
        options: [
          'Nếu quý mến ai đó thì phải chiều theo mọi yêu cầu của họ để không bị giận.',
          'Ở nơi đông người thân, nên im lặng chịu đựng để giữ hòa khí cho gia đình.',
          'Yêu quý là tôn trọng ranh giới, không bao giờ là ép buộc; sự im lặng chỉ bảo vệ kẻ xấu — cần dứt khoát từ chối hoặc tạo sự chú ý để thoát ra ngay.',
          'Chờ đến khi lớn hơn mới có quyền từ chối người lớn tuổi.'
        ],
        correctIndex: 2,
        explanation: {
          decodeTitle: 'Góc Giải Mã & Bài Học Kỹ Năng — Trang 9 & 10',
          whyCorrect:
            'Dù là bạn cùng trang lứa trong tình cảm tuổi teen hay người quen trong họ hàng, không ai có quyền ép buộc cơ thể em. Kẻ xấu thường lợi dụng tâm lý sợ mất lòng hoặc sợ bị chê "nhạy cảm quá mức" để tiếp tục hành vi.',
          skillTip:
            'Trong tình huống Trang 10, nhân vật nữ đã tạo tiếng động mạnh ("XOẢNG!") để thu hút sự chú ý của mọi người xung quanh và chạy ngay về phía mẹ. Phá vỡ sự im lặng là cách nhanh nhất để vô hiệu hóa kẻ xấu.',
          takeaway:
            'Sự im lặng chỉ bảo vệ kẻ xấu, tuyệt đối không bảo vệ nạn nhân!'
        }
      },
      {
        id: 'cp-5',
        pageIndex: 13,
        type: 'sequence',
        badge: 'Chặng 5 • Quy trình 4 bước ứng phó & Tìm trợ giúp',
        question:
          'Khi không may đối mặt với hành vi xâm hại, hãy sắp xếp 4 hình ảnh sau theo đúng quy trình 4 bước xử lý an toàn từ lúc thoát thân đến khi kết nối mạng lưới bảo vệ!',
        items: [
          {
            id: 'seq2-1',
            pageIndex: 10,
            caption: 'Phá vỡ sự im lặng, thoát khỏi tâm lý sợ mất lòng'
          },
          {
            id: 'seq2-2',
            pageIndex: 11,
            caption: 'Thực hành Quy tắc 3 bước: HÉT to – CHẠY an toàn – KỂ ngay'
          },
          {
            id: 'seq2-3',
            pageIndex: 12,
            caption: 'Không tự trách mình, dũng cảm kể với Người lớn tin cậy'
          },
          {
            id: 'seq2-4',
            pageIndex: 13,
            caption: 'Kích hoạt Mạng lưới bảo vệ & Tổng đài Quốc gia 111'
          }
        ],
        explanation: {
          decodeTitle: 'Góc Giải Mã & Bài Học Kỹ Năng — Trang 10 đến Trang 13',
          whyCorrect:
            'Quy trình chuẩn gồm 4 bước liên hoàn: (1) Phá vỡ im lặng khi nhận ra hành vi sai trái → (2) Xoay cổ tay về phía ngón cái đối phương để giật thoát, HÉT rõ hành vi ("KHÔNG! BUÔNG TÔI RA!"), CHẠY tới nơi đông người/cửa hàng tiện lợi (sẵn sàng bỏ lại cặp sách nếu cần) → (3) Hiểu rằng lỗi hoàn toàn thuộc về kẻ xấu, kể ngay với mẹ/bố/người lớn tin cậy → (4) Kết nối mạng lưới gia đình, nhà trường và Tổng đài 111.',
          skillTip:
            'Nhớ mẹo tự vệ ở Trang 11: Khi bị nắm chặt cổ tay, đừng giằng co ngược lại mà hãy xoay mạnh cổ tay về phía NGÓN CÁI của đối phương — đó là điểm yếu nhất để thoát ra!',
          takeaway:
            'Ghi nhớ bộ ba hành động vàng: HÉT thật to – CHẠY đến nơi an toàn – KỂ lại ngay lập tức.'
        }
      },
      {
        id: 'cp-6',
        pageIndex: 15,
        type: 'mcq',
        badge: 'Chặng 6 • Mạng lưới bảo vệ & Thông điệp lớn khôn',
        question:
          'Ngoài bố mẹ và thầy cô, Tổng đài Quốc gia Bảo vệ Trẻ em hoạt động miễn phí 24/7 tại Việt Nam mà các bạn học sinh nên ghi nhớ và dán ở nơi dễ thấy có số là bao nhiêu?',
        options: [
          '113',
          '111',
          '115',
          '114'
        ],
        correctIndex: 1,
        explanation: {
          decodeTitle: 'Góc Giải Mã & Bài Học Kỹ Năng — Trang 13, 14 & 15',
          whyCorrect:
            '111 là Tổng đài Quốc gia Bảo vệ Trẻ em tại Việt Nam — hoàn toàn miễn phí cước gọi, bảo mật thông tin và hoạt động 24/7 trên cả nước để lắng nghe, tư vấn và hỗ trợ kịp thời cho mọi trẻ em.',
          skillTip:
            'Hãy viết số 111 lên giấy nhớ và dán ở bàn học hoặc lưu vào danh bạ. Đồng thời hãy tự hào vì cơ thể đang lớn của em là một điều kỳ diệu — em không bao giờ phải chiến đấu một mình!',
          takeaway:
            'Cơ thể của bạn – Quyền của bạn. Hãy lớn lên tự tin, an toàn và hạnh phúc!'
        }
      }
    ]
  };
})(window);
