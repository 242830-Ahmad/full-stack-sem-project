import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { MessagesService } from './messages.service.js';
import { SendMessageDto } from './dto/send-message.dto.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe.js';

@UseGuards(JwtAuthGuard)
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get('conversations')
  async getConversations(@CurrentUser('userId') userId: string) {
    const conversations = await this.messagesService.getConversations(userId);
    return { success: true, data: conversations };
  }

  @Post()
  async sendMessage(
    @CurrentUser('userId') userId: string,
    @Body() dto: SendMessageDto,
  ) {
    const result = await this.messagesService.sendMessage(userId, dto);
    return {
      success: true,
      message: 'Message sent',
      data: result,
    };
  }

  @Get(':conversationId')
  async getMessages(
    @Param('conversationId', ParseObjectIdPipe) conversationId: string,
    @CurrentUser('userId') userId: string,
  ) {
    const data = await this.messagesService.getMessages(conversationId, userId);
    return { success: true, data };
  }
}
